// Decisões do celular viajante: onde ele para, o que mostra e quando existe.
// Sem Vue nem DOM, para testar sem montar nada.

export type TelaViajante =
  | { tipo: 'modelo'; slug: string }
  | { tipo: 'plano'; indice: number }
  | { tipo: 'trabalho'; slug: string }
  | { tipo: 'painel' }
  | { tipo: 'conversa'; passo: number } // 0..3, -1 = "Oi! Quero uma prévia."
  | { tipo: 'instagram' }

export type Lado = 'direita' | 'esquerda' | 'centro' | 'fora'

export interface Parada {
  /** id da seção da home (sem "hero", de onde o celular parte). */
  secao: string
  lado: Lado
  /** null: o celular sai da tela. */
  tela: TelaViajante | null
}

/**
 * Uma parada por seção, na ordem da home. O slug vazio de `modelo` e de `trabalho` quer dizer
 * "o modelo ativo" e "o primeiro trabalho da lista": quem monta o celular preenche.
 */
export const PARADAS: Parada[] = [
  { secao: 'provas', lado: 'direita', tela: { tipo: 'modelo', slug: '' } },
  { secao: 'precos', lado: 'direita', tela: { tipo: 'plano', indice: 0 } },
  { secao: 'no-ar', lado: 'esquerda', tela: { tipo: 'trabalho', slug: '' } },
  { secao: 'painel', lado: 'esquerda', tela: { tipo: 'painel' } },
  { secao: 'passos', lado: 'direita', tela: { tipo: 'conversa', passo: 0 } },
  { secao: 'quem', lado: 'fora', tela: null },
  { secao: 'instagram', lado: 'direita', tela: { tipo: 'instagram' } },
  { secao: 'perguntas', lado: 'fora', tela: null },
  { secao: 'contato', lado: 'direita', tela: { tipo: 'conversa', passo: -1 } },
]

const LARGURA_MINIMA = 1024

/** O celular viajante só existe no desktop e sem "reduzir movimento". */
export function usarViajante(largura: number, reduzirMovimento: boolean): boolean {
  return largura >= LARGURA_MINIMA && !reduzirMovimento
}

/** A tela forçada (hover) vence a da parada; sem dados do Instagram, a parada some. */
export function telaEfetiva(
  parada: Parada,
  forcada: TelaViajante | null,
  temInstagram: boolean,
): { tela: TelaViajante | null; lado: Lado } {
  if (parada.tela?.tipo === 'instagram' && !temInstagram) return { tela: null, lado: 'fora' }
  return { tela: forcada ?? parada.tela, lado: parada.lado }
}
