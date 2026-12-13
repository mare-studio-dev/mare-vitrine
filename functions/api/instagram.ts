// GET /api/instagram: posts recentes do Instagram, com cache de borda de 300 s.
import { responderInstagram } from '../lib/instagramMeta'
import { tokenAtual } from '../lib/tokenInstagram'
import type { Env } from '../lib/tokenInstagram'

export const onRequestGet: PagesFunction<Env> = async ({ request, env, waitUntil }) => {
  const cache = caches.default
  const chave = request.url

  const guardada = await cache.match(chave)
  if (guardada) return guardada

  const resposta = await responderInstagram({
    token: () => tokenAtual(env, Date.now(), fetch, waitUntil),
    fetch,
  })
  if (resposta.status === 200) waitUntil(cache.put(chave, resposta.clone()))
  return resposta
}
