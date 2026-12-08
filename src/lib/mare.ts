// Contas da maré do hero, separadas do DOM para poder testar.

/** A foto termina de encolher em 60% do percurso da seção. */
const FRACAO_PERCURSO = 0.6

export function progressoMare(topo: number, alturaSecao: number, alturaJanela: number): number {
  const percurso = (alturaSecao - alturaJanela) * FRACAO_PERCURSO
  if (percurso <= 0) return 0
  return Math.min(1, Math.max(0, -topo / percurso))
}

export function respiroLateral(largura: number): '5%' | '18%' {
  return largura < 600 ? '5%' : '18%'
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
