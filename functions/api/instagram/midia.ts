// GET /api/instagram/midia?u=<url>: repassa imagem ou vídeo do CDN da Meta.
// O CDN recusa uso em outro site (Cross-Origin-Resource-Policy); por aqui passa só host permitido.
import { hostPermitido } from '../../lib/instagramMeta'

const CABECALHOS_REPASSADOS = ['Content-Type', 'Content-Length', 'Content-Range', 'Accept-Ranges']

/** Só imagem e vídeo. SVG fica de fora: é imagem que pode carregar script, e a Meta não serve SVG. */
function tipoPermitido(tipo: string | null): boolean {
  const t = (tipo ?? '').split(';')[0].trim().toLowerCase()
  return (t.startsWith('image/') || t.startsWith('video/')) && t !== 'image/svg+xml'
}

function erro(status: number, corpo: string, cache: string): Response {
  return new Response(corpo, { status, headers: { 'Cache-Control': cache } })
}

export const onRequestGet: PagesFunction = async ({ request }) => {
  const alvo = new URL(request.url).searchParams.get('u')
  if (!alvo || !hostPermitido(alvo)) return erro(400, 'Endereço de mídia inválido.', 'no-store')

  const pedido = new Headers()
  const faixa = request.headers.get('Range')
  if (faixa) pedido.set('Range', faixa)

  let origem: Response
  try {
    origem = await fetch(alvo, { headers: pedido, redirect: 'manual' })
  } catch {
    return erro(502, 'Mídia indisponível.', 'no-store')
  }
  if (origem.status !== 200 && origem.status !== 206) return erro(502, 'Mídia indisponível.', 'no-store')
  if (!tipoPermitido(origem.headers.get('Content-Type'))) {
    await origem.body?.cancel()
    return erro(502, 'Mídia indisponível.', 'no-store')
  }

  const saida = new Headers()
  for (const nome of CABECALHOS_REPASSADOS) {
    const valor = origem.headers.get(nome)
    if (valor) saida.set(nome, valor)
  }
  saida.set('Cache-Control', 'public, max-age=3600')
  saida.set('X-Content-Type-Options', 'nosniff')
  saida.set('Content-Security-Policy', "default-src 'none'")
  return new Response(origem.body, { status: origem.status, headers: saida })
}
