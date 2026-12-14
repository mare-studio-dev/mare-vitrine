// Leitura e renovação do token de longa duração do Instagram.
// O token nunca sai daqui para o navegador nem vai para log.
import { precisaRenovar, registrarErro } from './instagramMeta'

export interface Env {
  /** Segredo do projeto na Cloudflare; pode faltar enquanto o Arthur não configura. */
  IG_TOKEN?: string
  /** KV da renovação; sem ele a função usa só o IG_TOKEN e não renova. */
  IG_KV?: KVNamespace
}

interface TokenGuardado {
  token: string
  expiraEm: number | null
}

const CHAVE_KV = 'ig:token'
const URL_RENOVACAO = 'https://graph.instagram.com/refresh_access_token'

async function lerGuardado(kv: KVNamespace): Promise<TokenGuardado | null> {
  try {
    const bruto = await kv.get(CHAVE_KV)
    if (!bruto) return null
    const g = JSON.parse(bruto) as Partial<TokenGuardado>
    if (typeof g.token !== 'string' || g.token === '') return null
    return { token: g.token, expiraEm: typeof g.expiraEm === 'number' ? g.expiraEm : null }
  } catch {
    return null
  }
}

/** Renova o token e grava no KV. Qualquer falha é engolida: o token antigo segue valendo até vencer. */
async function renovar(kv: KVNamespace, token: string, agora: number, fetchFn: typeof fetch): Promise<void> {
  try {
    const r = await fetchFn(
      `${URL_RENOVACAO}?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`,
    )
    if (!r.ok) {
      registrarErro(`renovação do token recusada pela Meta (status ${r.status})`)
      return
    }
    const dados = (await r.json()) as { access_token?: unknown; expires_in?: unknown }
    if (typeof dados.access_token !== 'string' || typeof dados.expires_in !== 'number') {
      registrarErro('renovação do token voltou sem access_token ou expires_in')
      return
    }
    const novo: TokenGuardado = { token: dados.access_token, expiraEm: agora + dados.expires_in * 1000 }
    await kv.put(CHAVE_KV, JSON.stringify(novo))
  } catch {
    // Sem renovação agora; a próxima requisição tenta de novo. A mensagem do erro pode ter a URL com o token.
    registrarErro('renovação do token falhou (rede, resposta ilegível ou KV)')
  }
}

/**
 * Token em uso: o do KV se houver, senão o segredo; null se não houver nenhum.
 * Agenda renovação (via aoRenovar) quando faltar pouco para vencer, mas só se o KV estiver ligado.
 */
export async function tokenAtual(
  env: Env,
  agora: number,
  fetchFn: typeof fetch,
  aoRenovar: (p: Promise<unknown>) => void,
): Promise<string | null> {
  const kv = env.IG_KV
  const guardado = (kv ? await lerGuardado(kv) : null) ?? (env.IG_TOKEN ? { token: env.IG_TOKEN, expiraEm: null } : null)
  if (!guardado) return null
  if (kv && precisaRenovar(guardado.expiraEm, agora)) {
    aoRenovar(renovar(kv, guardado.token, agora, fetchFn))
  }
  return guardado.token
}
