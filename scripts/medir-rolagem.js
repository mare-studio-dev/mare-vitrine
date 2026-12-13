// Script de medição da rolagem do hero. Sem imports e sem build: cole inteiro
// no console do navegador (ou rode por uma ferramenta de "javascript eval") e
// depois chame:  await medirRolagem()
//
// Rola de cima até o fim do #hero e volta, em `ms` milissegundos no total,
// contando quadros longos (> 50 ms) que começaram durante a rolagem. Ao final,
// restaura a posição de rolagem original e desconecta o observador.
window.medirRolagem = function medirRolagem(ms = 6000) {
  const hero = document.querySelector('#hero');
  if (!hero) return Promise.reject(new Error('Elemento #hero não encontrado'));

  const tipos = PerformanceObserver.supportedEntryTypes || [];
  const tipo = tipos.includes('long-animation-frame') ? 'long-animation-frame' : 'longtask';

  const posicaoOriginal = window.scrollY;
  const topoHero = hero.getBoundingClientRect().top + window.scrollY;
  const inicio = topoHero;
  const fim = Math.max(inicio, topoHero + hero.offsetHeight - window.innerHeight);

  const entradas = [];
  let observador = null;
  if (tipos.includes(tipo)) {
    observador = new PerformanceObserver((lista) => entradas.push(...lista.getEntries()));
    observador.observe({ type: tipo, buffered: false });
  }

  const video = (contentType) =>
    navigator.mediaCapabilities
      .decodingInfo({
        type: 'media-source',
        video: { contentType, width: 1920, height: 1080, bitrate: 4_000_000, framerate: 24 },
      })
      .then(({ supported, smooth, powerEfficient }) => ({
        suportado: supported,
        suave: smooth,
        eficiente: powerEfficient,
      }))
      .catch(() => ({ suportado: false, suave: false, eficiente: false }));

  const rolagem = new Promise((resolver) => {
    let quadros = 0;
    let t0 = null;
    let janelaInicio = 0;
    let janelaFim = 0;

    window.scrollTo(0, inicio);

    function passo(agora) {
      if (t0 === null) {
        t0 = agora;
        janelaInicio = performance.now();
      }
      const progresso = Math.min((agora - t0) / ms, 1);
      // Ida na primeira metade, volta na segunda.
      const fracao = progresso < 0.5 ? progresso * 2 : (1 - progresso) * 2;
      window.scrollTo(0, inicio + (fim - inicio) * fracao);
      quadros += 1;
      if (progresso < 1) {
        requestAnimationFrame(passo);
      } else {
        janelaFim = performance.now();
        resolver({ totalQuadros: quadros, janelaInicio, janelaFim });
      }
    }
    requestAnimationFrame(passo);
  });

  return rolagem.then(async ({ totalQuadros, janelaInicio, janelaFim }) => {
    // Dá um instante para o observador entregar as últimas entradas.
    await new Promise((r) => setTimeout(r, 200));
    if (observador) {
      entradas.push(...observador.takeRecords());
      observador.disconnect();
    }
    window.scrollTo(0, posicaoOriginal);

    const naJanela = entradas.filter(
      (e) => e.startTime >= janelaInicio && e.startTime <= janelaFim && e.duration > 50,
    );
    const [vp9, h264] = await Promise.all([
      video('video/webm; codecs="vp09.00.10.08"'),
      video('video/mp4; codecs="avc1.640028"'),
    ]);

    return {
      quadrosLongos: naJanela.length,
      piorMs: Math.round(naJanela.reduce((pior, e) => Math.max(pior, e.duration), 0)),
      totalQuadros,
      // Quadros por segundo durante a rolagem (o monitor do Arthur faz 60 parado).
      fpsRolagem: Math.round(totalQuadros / ((janelaFim - janelaInicio) / 1000)),
      vp9,
      h264,
      fonteEmUso: document.querySelector('#hero video')?.currentSrc ?? '',
    };
  });
};
