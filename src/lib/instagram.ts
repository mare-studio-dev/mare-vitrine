// Tipos e validação da resposta do Instagram. Sem dependência de DOM nem de Vue:
// o mesmo arquivo é usado pela Cloudflare Pages Function.

export interface PostInstagram {
  id: string
  tipo: 'imagem' | 'video' | 'carrossel'
  /** Imagem (ou capa do vídeo), https. */
  imagem: string
  /** Só em vídeo/Reel. */
  video?: string
  /** https://www.instagram.com/... */
  link: string
  legenda: string
  data: string // ISO
}

export interface RespostaInstagram {
  perfil: { usuario: string; foto?: string; totalPosts: number }
  posts: PostInstagram[]
}

const MAX_POSTS = 12
const MAX_LEGENDA = 120
const TIPOS = ['imagem', 'video', 'carrossel']

function ehObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function ehHttps(v: unknown): v is string {
  if (typeof v !== 'string') return false
  try {
    return new URL(v).protocol === 'https:'
  } catch {
    return false
  }
}

/** https, ou caminho relativo do próprio site (nunca "//host"). */
function ehMidia(v: unknown): v is string {
  if (typeof v !== 'string') return false
  // "/\\host" vira "//host" nos navegadores, então também é recusado.
  if (v.startsWith('/') && v[1] !== '/' && v[1] !== '\\') return true
  return ehHttps(v)
}

function ehLinkInstagram(v: unknown): v is string {
  if (!ehHttps(v)) return false
  const host = new URL(v).hostname
  return host === 'instagram.com' || host.endsWith('.instagram.com')
}

function cortar(legenda: string): string {
  // Por pontos de código, para nunca partir um emoji ao meio.
  const letras = Array.from(legenda)
  return letras.length > MAX_LEGENDA ? letras.slice(0, MAX_LEGENDA - 1).join('').trimEnd() + '…' : legenda
}

function validarPost(p: unknown): PostInstagram | null {
  if (!ehObjeto(p)) return null
  const { id, tipo, imagem, video, link, legenda, data } = p
  if (typeof id !== 'string' || id === '') return null
  if (typeof tipo !== 'string' || !TIPOS.includes(tipo)) return null
  if (!ehMidia(imagem) || !ehLinkInstagram(link)) return null
  if (typeof data !== 'string' || Number.isNaN(Date.parse(data))) return null
  const resultado: PostInstagram = {
    id,
    tipo: tipo as PostInstagram['tipo'],
    imagem,
    link,
    legenda: typeof legenda === 'string' ? cortar(legenda) : '',
    data,
  }
  if (video !== undefined && ehMidia(video)) resultado.video = video
  return resultado
}

/** Devolve a resposta saneada, ou null quando não há nada seguro para mostrar. */
export function validarResposta(json: unknown): RespostaInstagram | null {
  if (!ehObjeto(json) || !ehObjeto(json.perfil) || !Array.isArray(json.posts)) return null
  const { usuario, foto, totalPosts } = json.perfil
  if (typeof usuario !== 'string' || usuario === '') return null

  const validos = json.posts
    .map(validarPost)
    .filter((p): p is PostInstagram => p !== null)
    .sort((a, b) => Date.parse(b.data) - Date.parse(a.data))
  if (validos.length === 0) return null

  // O vídeo/Reel mais recente abre a lista; o resto segue por data decrescente.
  const indiceVideo = validos.findIndex((p) => p.tipo === 'video')
  if (indiceVideo > 0) validos.unshift(...validos.splice(indiceVideo, 1))

  return {
    perfil: {
      usuario,
      // A foto de perfil é opcional: a Meta pode omiti-la, e isso não derruba a seção.
      ...(ehMidia(foto) ? { foto } : {}),
      totalPosts: typeof totalPosts === 'number' && Number.isInteger(totalPosts) && totalPosts >= 0 ? totalPosts : validos.length,
    },
    posts: validos.slice(0, MAX_POSTS),
  }
}
