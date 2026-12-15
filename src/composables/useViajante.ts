import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { PARADAS, type Lado } from '../lib/viajante'

export interface Gsap {
  gsap: typeof import('gsap').gsap
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger
}

/** Largura do `.conteudo` das seções: até 1240px, com 5vw de respiro de cada lado. */
const LARGURA_CONTEUDO = 1240

function sobraConteudo(alvo: HTMLElement): number {
  return Math.min(LARGURA_CONTEUDO, window.innerWidth * 0.9) - alvo.offsetWidth
}

/** Valor de `x` em px, calculado pelo GSAP na hora do tween (função por alvo). */
type ValorX = number | ((indice: number, alvo: HTMLElement) => number)

/**
 * Para onde a camada vai em cada lado. A camada é `position: fixed`, encostada na borda direita
 * do `.conteudo` e centrada na vertical, então `x` é uma translação a partir dali:
 * 0 = coluna da direita, negativo = para a esquerda (até a borda esquerda do conteúdo).
 * Só transform e opacity.
 */
export const DESTINOS: Record<Lado, { x: ValorX; opacity: number; scale: number }> = {
  direita: { x: 0, opacity: 1, scale: 1 },
  esquerda: { x: (_i, alvo) => -sobraConteudo(alvo), opacity: 1, scale: 1 },
  centro: { x: (_i, alvo) => -sobraConteudo(alvo) / 2, opacity: 1, scale: 1 },
  fora: { x: 0, opacity: 0, scale: 0.9 },
}

/** Curva das viagens entre lados e da passagem do hero. */
const CURVA = 'power3.inOut'
const CURVA_PASSAGEM = 'power2.out'

/** Debounce do refresh do ScrollTrigger quando a altura da página muda. */
const ESPERA_REFRESH_MS = 150

function ladoPadrao(secao: string): Lado {
  return PARADAS.find((p) => p.secao === secao)?.lado ?? 'fora'
}

function carregarPadrao(): Promise<Gsap> {
  return Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([g, st]) => ({
    gsap: g.gsap,
    ScrollTrigger: st.ScrollTrigger,
  }))
}

interface Opcoes {
  camada: Readonly<Ref<HTMLElement | null>>
  ativo: Ref<boolean>
  secoes: () => HTMLElement[]
  aoParar: (secao: string) => void
  ladoDe?: (secao: string) => Lado
  carregarGsap?: () => Promise<Gsap>
}

/**
 * Carrega GSAP + ScrollTrigger só quando `ativo` e move a camada fixa do celular viajante
 * conforme a seção em foco. Nunca usa `pin`: a altura das seções não muda.
 */
export function useViajante(opcoes: Opcoes) {
  const { camada, ativo, secoes, aoParar, ladoDe = ladoPadrao, carregarGsap = carregarPadrao } = opcoes
  const pronto = ref(false)
  let gsapAtual: Gsap | null = null
  let gatilhos: { kill: () => void }[] = []
  let geracao = 0
  let observador: ResizeObserver | null = null
  let espera: ReturnType<typeof setTimeout> | undefined

  /**
   * O ScrollTrigger não percebe sozinho quando a página muda de altura (linha do No ar aberta,
   * pergunta aberta): as posições ficariam velhas. Observa o body e recalcula, com debounce.
   */
  function observarAltura() {
    if (typeof ResizeObserver === 'undefined') return
    observador = new ResizeObserver(() => {
      clearTimeout(espera)
      espera = setTimeout(atualizar, ESPERA_REFRESH_MS)
    })
    observador.observe(document.body)
  }

  function mover(lado: Lado) {
    if (!gsapAtual || !camada.value) return
    const { x, opacity, scale } = DESTINOS[lado]
    gsapAtual.gsap.to(camada.value, {
      x,
      opacity,
      scale,
      duration: 0.7,
      ease: CURVA,
      overwrite: 'auto',
    })
  }

  /**
   * Passagem do hero: a camada aparece exatamente sobre `de` (o celular do hero), sem salto,
   * e então desliza até o lado da parada. A conta usa o centro (transform-origin da camada).
   */
  function passar(de: DOMRect, lado: Lado) {
    const el = camada.value
    if (!gsapAtual || !el) return
    const { gsap } = gsapAtual
    gsap.killTweensOf(el)
    gsap.set(el, { x: 0, y: 0, scale: 1 })
    const base = el.getBoundingClientRect()
    gsap.set(el, {
      x: de.left + de.width / 2 - (base.left + base.width / 2),
      y: de.top + de.height / 2 - (base.top + base.height / 2),
      scale: base.width > 0 ? de.width / base.width : 1,
      opacity: 1,
    })
    const { x, opacity, scale } = DESTINOS[lado]
    gsap.to(el, { x, y: 0, opacity, scale, duration: 0.9, ease: CURVA_PASSAGEM, overwrite: 'auto' })
  }

  /** Recalcula início e fim dos triggers (ex.: a seção do Instagram apareceu). */
  function atualizar() {
    if (pronto.value) gsapAtual?.ScrollTrigger.refresh()
  }

  function desfazer() {
    observador?.disconnect()
    observador = null
    clearTimeout(espera)
    for (const g of gatilhos) g.kill()
    gatilhos = []
    if (gsapAtual && camada.value) {
      // Mata o tween em curso (0,7 s): sem isso ele continuaria escrevendo transform e opacity.
      gsapAtual.gsap.killTweensOf(camada.value)
      gsapAtual.gsap.set(camada.value, { clearProps: 'all' })
    }
    gsapAtual = null
    pronto.value = false
  }

  async function montar(minha: number) {
    let modulo: Gsap
    try {
      modulo = await carregarGsap()
    } catch {
      return
    }
    // Ativação velha: o `ativo` mudou (ou desmontou) enquanto o import carregava.
    if (minha !== geracao) return
    modulo.gsap.registerPlugin(modulo.ScrollTrigger)
    gsapAtual = modulo
    gatilhos = secoes().map((el) => {
      // Um bloco sem id próprio (o do Instagram) diz o nome da parada em data-parada.
      const nome = el.dataset.parada || el.id
      // Numa rolagem rápida que passa por cima da seção inteira, o ScrollTrigger chama a entrada
      // e a saída no mesmo tick, com a seção já inativa: essa não vira parada.
      const entrar = (self: { isActive: boolean }) => {
        if (!self.isActive) return
        mover(ladoDe(nome))
        aoParar(nome)
      }
      // Janelas contíguas (a seção que cruza o meio da tela), sem sobreposição: em qualquer ponto
      // da rolagem há uma só seção ativa, descendo ou subindo.
      return modulo.ScrollTrigger.create({
        trigger: el,
        start: 'top center',
        end: 'bottom center',
        onEnter: entrar,
        onEnterBack: entrar,
      })
    })
    pronto.value = true
    observarAltura()
  }

  watch(
    ativo,
    (ligado) => {
      geracao++
      desfazer()
      if (ligado) void montar(geracao)
    },
    { immediate: true },
  )

  onBeforeUnmount(() => {
    geracao++
    desfazer()
  })

  return { pronto, mover, passar, atualizar }
}
