// Contas da maré do hero, separadas do DOM para poder testar.

/** A foto termina de encolher em 60% do percurso da seção. */
const FRACAO_PERCURSO = 0.6

export function progressoMare(topo: number, alturaSecao: number, alturaJanela: number): number {
  const percurso = (alturaSecao - alturaJanela) * FRACAO_PERCURSO
  if (percurso <= 0) return 0
  return Math.min(1, Math.max(0, -topo / percurso))
}


export function estadoRolagem(
  scrollY: number,
  alturaJanela: number,
): { cabecalhoSolido: boolean; barraVisivel: boolean } {
  return {
    cabecalhoSolido: scrollY > alturaJanela * 0.25,
    barraVisivel: scrollY > alturaJanela * 0.5,
  }
}

/**
 * Layout do hero. Precisa bater com as media queries do HeroMare.vue:
 * desktop = (min-width: 1024px); deitado = (orientation: landscape) and (max-height: 560px).
 */
export type ModoHero = 'desktop' | 'deitado' | 'retrato'

export function modoHero(largura: number, altura: number): ModoHero {
  if (largura >= 1024) return 'desktop'
  if (largura > altura && altura <= 560) return 'deitado'
  return 'retrato'
}

const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/**
 * Escala do celular do hero. O aparelho é desenhado numa largura fixa e só a escala muda,
 * para o conteúdo da tela nunca ficar espremido.
 * - desktop: o tamanho do protótipo ((altura da janela − 330) × 0,47), nunca abaixo de 150px,
 *   e sem passar da altura livre;
 * - deitado: cabe na altura livre, no máximo 0,62;
 * - retrato: cabe entre as pílulas e a barra, mínimo 0,4.
 */
export function escalaCelular(
  modo: ModoHero,
  m: { alturaJanela: number; alturaLivre: number; alturaCelular: number; larguraCelular: number },
): number {
  // Sem layout ainda (ex.: elemento oculto), mantém o tamanho do desenho.
  if (!(m.alturaCelular > 0) || !(m.larguraCelular > 0)) return 1
  const pelaAltura = m.alturaLivre / m.alturaCelular
  if (modo === 'desktop') {
    const largura = limitar((m.alturaJanela - 330) * 0.47, 150, m.larguraCelular)
    return Math.min(largura / m.larguraCelular, pelaAltura)
  }
  if (modo === 'deitado') return limitar(pelaAltura, 0.25, 0.62)
  return limitar(pelaAltura, 0.4, 1)
}
