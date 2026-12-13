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
