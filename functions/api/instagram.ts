// GET /api/instagram: posts recentes do Instagram, com cache de borda de 300 s.
// Falha também fica 60 s no cache de borda, para uma queda da Meta não virar uma chamada por visita.
import { responderInstagram } from '../lib/instagramMeta'
import { credenciaisInstagram } from '../lib/tokenInstagram'
import type { Env } from '../lib/tokenInstagram'

const CACHE_FALHA = 'public, max-age=60'

/** O navegador nunca guarda a falha: quando a Meta voltar, a próxima visita já vê os posts. */
function semCacheNoNavegador(r: Response): Response {
  const cabecalhos = new Headers(r.headers)
  cabecalhos.set('Cache-Control', 'no-store')
  return new Response(r.body, { status: r.status, headers: cabecalhos })
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env, waitUntil }) => {
  const cache = caches.default
  // Sem a query string: "?x=1" não pode furar o cache.
  const u = new URL(request.url)
  const chave = u.origin + u.pathname

  const guardada = await cache.match(chave)
  if (guardada) return guardada.status === 200 ? guardada : semCacheNoNavegador(guardada)

  const resposta = await responderInstagram({
    credenciais: async () => credenciaisInstagram(env),
    fetch,
  })
  if (resposta.status === 200) {
    waitUntil(cache.put(chave, resposta.clone()))
  } else {
    const copia = new Response(await resposta.clone().arrayBuffer(), {
      status: resposta.status,
      headers: resposta.headers,
    })
    copia.headers.set('Cache-Control', CACHE_FALHA)
    waitUntil(cache.put(chave, copia))
  }
  return resposta
}
