import type { VideoFundo } from '../tipos'

interface ConexaoRede {
  saveData?: boolean
}

/** Só toca o vídeo de fundo se ele existe, sem "reduzir movimento" e sem economia de dados. */
export function videoPermitido(
  video: VideoFundo | undefined,
  reduzirMovimento: boolean,
  conexao: ConexaoRede | undefined = (navigator as Navigator & { connection?: ConexaoRede }).connection,
): boolean {
  if (!video || reduzirMovimento) return false
  return !conexao?.saveData
}

/**
 * Máscara que esconde o vídeo acima do horizonte. Com object-fit: cover, a foto é cortada
 * em cima e embaixo quando a tela é mais larga que ela; por isso a altura do horizonte
 * na caixa depende da proporção da tela.
 */
export function mascaraHorizonte(
  horizonte: number,
  caixa: { largura: number; altura: number },
  proporcaoMidia = 16 / 9,
): string {
  const alturaMidia = Math.max(caixa.altura, caixa.largura / proporcaoMidia)
  const y = caixa.altura / 2 + (horizonte - 0.5) * alturaMidia
  const pct = (v: number) => `${((v / caixa.altura) * 100).toFixed(2)}%`
  const inicio = y - alturaMidia * 0.005
  const fim = y + alturaMidia * 0.04
  return `linear-gradient(to bottom, transparent ${pct(inicio)}, #000 ${pct(fim)})`
}
