// Credenciais do Instagram lidas das variáveis do projeto na Cloudflare.
// O token é de usuário do sistema do portfólio Maré Studio (login unificado) e não vence,
// por isso não há renovação. O token nunca sai daqui para o navegador nem vai para log.
import type { CredenciaisInstagram } from './instagramMeta'

export interface Env {
  /** Segredo do projeto na Cloudflare; pode faltar enquanto não for configurado. */
  IG_TOKEN?: string
  /** Identificação numérica da conta @marestudio.dev na Graph API (não é segredo). */
  IG_USER_ID?: string
}

/** Token e conta em uso; null se faltar qualquer um dos dois. */
export function credenciaisInstagram(env: Env): CredenciaisInstagram | null {
  const token = env.IG_TOKEN?.trim()
  const usuarioId = env.IG_USER_ID?.trim()
  if (!token || !usuarioId) return null
  return { token, usuarioId }
}
