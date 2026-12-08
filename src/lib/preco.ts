// Preço em reais para a demonstração do painel.

export function formatarPreco(valor: number): string {
  return 'R$ ' + valor.toLocaleString('pt-BR')
}

/** Lê o que a pessoa digitou no painel. Vazio, inválido ou negativo vira 0. */
export function lerPreco(texto: string): number {
  const n = Number(texto)
  return Number.isFinite(n) && n > 0 ? n : 0
}
