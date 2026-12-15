// Lógica pura da Cloudflare Pages Function do Instagram (API do Instagram com login unificado:
// token de usuário do sistema do portfólio, que não vence, e graph.facebook.com).
// Sem acesso a KV nem a variáveis de ambiente: tudo entra por parâmetro, para testar sem rede.
import { validarResposta } from '../../src/lib/instagram'
import type { PostInstagram, RespostaInstagram } from '../../src/lib/instagram'

const BASE_META = 'https://graph.facebook.com'
const CAMPOS_PERFIL = 'username,profile_picture_url,media_count'
const CAMPOS_MIDIA =
  'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}'

export interface PerfilMeta {
  username: string
  profile_picture_url?: string
  media_count: number
}

export interface FilhoMeta {
  media_type: string
  media_url?: string
  thumbnail_url?: string
}

export interface MidiaMeta {
  id: string
  caption?: string
  media_type: string
  media_url?: string
  thumbnail_url?: string
  permalink: string
  timestamp: string
  children?: { data: FilhoMeta[] }
}

/** Primeira imagem do carrossel (filho IMAGE, ou capa do filho VIDEO); senão, a própria capa. */
function imagemDoCarrossel(m: MidiaMeta): string | undefined {
  for (const filho of m.children?.data ?? []) {
    const url = filho.media_type === 'VIDEO' ? filho.thumbnail_url : filho.media_url
    if (url) return url
  }
  return m.media_url ?? m.thumbnail_url
}

function montarPost(m: MidiaMeta, urlMidia: (u: string) => string): PostInstagram | null {
  const base = { id: m.id, link: m.permalink, legenda: m.caption ?? '', data: m.timestamp }
  if (m.media_type === 'IMAGE') {
    return m.media_url ? { ...base, tipo: 'imagem', imagem: urlMidia(m.media_url) } : null
  }
  if (m.media_type === 'VIDEO') {
    const capa = m.thumbnail_url
    if (!capa) return null
    // O vídeo também passa pela rota de mídia: o CDN da Meta recusa <video> de outro site pelo mesmo motivo.
    return { ...base, tipo: 'video', imagem: urlMidia(capa), ...(m.media_url ? { video: urlMidia(m.media_url) } : {}) }
  }
  if (m.media_type === 'CAROUSEL_ALBUM') {
    const imagem = imagemDoCarrossel(m)
    return imagem ? { ...base, tipo: 'carrossel', imagem: urlMidia(imagem) } : null
  }
  return null
}

/** Converte os campos da Meta no formato do site. Posts sem imagem utilizável ou de tipo desconhecido são descartados. */
export function montarResposta(
  perfil: PerfilMeta,
  midias: MidiaMeta[],
  urlMidia: (u: string) => string,
): RespostaInstagram {
  return {
    perfil: {
      usuario: perfil.username,
      ...(perfil.profile_picture_url ? { foto: urlMidia(perfil.profile_picture_url) } : {}),
      totalPosts: perfil.media_count,
    },
    posts: midias.map((m) => montarPost(m, urlMidia)).filter((p): p is PostInstagram => p !== null),
  }
}

/** Só https e subdomínios do CDN da Meta (nunca o domínio puro nem hosts que apenas contêm o nome). */
export function hostPermitido(url: string): boolean {
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return false
  }
  if (u.protocol !== 'https:' || u.port !== '' || u.username !== '' || u.password !== '') return false
  return u.hostname.endsWith('.cdninstagram.com') || u.hostname.endsWith('.fbcdn.net')
}

const urlDeMidia = (u: string) => '/api/instagram/midia?u=' + encodeURIComponent(u)

function indisponivel(): Response {
  return new Response('{"erro":"indisponivel"}', {
    status: 503,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
}

/** Erro com mensagem montada aqui (sem URL nem token), segura para ir ao log. */
class FalhaMeta extends Error {}

/** Registra nos logs da Cloudflare. Nunca passe o token nem URL que o contenha. */
export function registrarErro(motivo: string): void {
  console.error(`instagram: ${motivo}`)
}

async function buscar<T>(fetchFn: typeof fetch, caminho: string, campos: string, token: string, extra = ''): Promise<T> {
  const url = `${BASE_META}${caminho}?fields=${campos}${extra}&access_token=${encodeURIComponent(token)}`
  const r = await fetchFn(url)
  if (!r.ok) throw new FalhaMeta(`Meta respondeu ${r.status} em ${caminho}`)
  return (await r.json()) as T
}

/**
 * Consulta a Meta e devolve o JSON do site. Qualquer falha (token, rede, erro da Meta ou resposta
 * estranha) vira 503 genérico: o corpo nunca carrega o token nem a mensagem da Meta.
 */
export interface CredenciaisInstagram {
  token: string
  /** Identificação (só dígitos) da conta profissional do Instagram na Graph API. */
  usuarioId: string
}

export async function responderInstagram(deps: {
  credenciais: () => Promise<CredenciaisInstagram | null>
  fetch: typeof fetch
}): Promise<Response> {
  try {
    const cred = await deps.credenciais()
    if (!cred) {
      registrarErro('sem credenciais configuradas (IG_TOKEN ou IG_USER_ID)')
      return indisponivel()
    }
    if (!/^\d+$/.test(cred.usuarioId)) {
      registrarErro('IG_USER_ID inválido (precisa ser só dígitos)')
      return indisponivel()
    }
    const { token, usuarioId } = cred
    const [perfil, midias] = await Promise.all([
      buscar<PerfilMeta>(deps.fetch, `/${usuarioId}`, CAMPOS_PERFIL, token),
      buscar<{ data?: MidiaMeta[] }>(deps.fetch, `/${usuarioId}/media`, CAMPOS_MIDIA, token, '&limit=12'),
    ])
    const valida = validarResposta(montarResposta(perfil, midias.data ?? [], urlDeMidia))
    if (!valida) {
      registrarErro('resposta da Meta não passou na validação')
      return indisponivel()
    }
    return new Response(JSON.stringify(valida), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' },
    })
  } catch (e) {
    // A mensagem de um erro de rede pode trazer a URL com o token: só a nossa (FalhaMeta) vai ao log.
    registrarErro(e instanceof FalhaMeta ? e.message : 'erro de rede ou resposta ilegível da Meta')
    return indisponivel()
  }
}
