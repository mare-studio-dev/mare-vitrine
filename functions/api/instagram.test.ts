import { afterEach, describe, expect, it, vi } from 'vitest'
import { onRequestGet } from './instagram'

const URL_API = 'https://site.test/api/instagram'

function cacheFalso(acerto?: Response) {
  return {
    match: vi.fn(async () => acerto),
    put: vi.fn(async () => {}),
  }
}

function contexto(env: unknown = { IG_TOKEN: 'segredo-123', IG_KV: { get: async () => null, put: async () => {} } }) {
  const espera: Promise<unknown>[] = []
  return {
    espera,
    ctx: { request: new Request(URL_API), env, waitUntil: (p: Promise<unknown>) => void espera.push(p) } as never,
  }
}

const meta = (url: string) =>
  url.includes('/me/media')
    ? { data: [{ id: '1', media_type: 'IMAGE', media_url: 'https://scontent.cdninstagram.com/a.jpg', permalink: 'https://www.instagram.com/p/A/', timestamp: '2026-12-10T10:00:00+0000' }] }
    : url.includes('refresh_access_token')
      ? { access_token: 'novo', expires_in: 5184000 }
      : { username: 'marestudio.dev', media_count: 1 }

afterEach(() => vi.unstubAllGlobals())

describe('/api/instagram', () => {
  it('acerto no cache devolve sem consultar a Meta', async () => {
    const cache = cacheFalso(new Response('{"do":"cache"}'))
    vi.stubGlobal('caches', { default: cache })
    const f = vi.fn()
    vi.stubGlobal('fetch', f)
    const { ctx } = contexto()
    const r = await onRequestGet(ctx)
    expect(await r.text()).toBe('{"do":"cache"}')
    expect(f).not.toHaveBeenCalled()
    expect(cache.match).toHaveBeenCalledWith(URL_API)
  })

  it('erro de cache (miss) consulta a Meta, usa mídia via proxy e grava no cache só com 200', async () => {
    const cache = cacheFalso()
    vi.stubGlobal('caches', { default: cache })
    vi.stubGlobal('fetch', vi.fn(async (u: string) => new Response(JSON.stringify(meta(u)))))
    const { ctx, espera } = contexto()
    const r = await onRequestGet(ctx)
    expect(r.status).toBe(200)
    const corpo = (await r.json()) as { perfil: { usuario: string }; posts: { imagem: string }[] }
    expect(corpo.perfil.usuario).toBe('marestudio.dev')
    expect(corpo.posts[0].imagem).toMatch(/^\/api\/instagram\/midia\?u=/)
    await Promise.all(espera)
    expect(cache.put).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(corpo)).not.toContain('segredo-123')
  })

  it('falha da Meta devolve 503 e não grava no cache', async () => {
    const cache = cacheFalso()
    vi.stubGlobal('caches', { default: cache })
    vi.stubGlobal('fetch', vi.fn(async () => new Response('x', { status: 500 })))
    const { ctx, espera } = contexto()
    const r = await onRequestGet(ctx)
    expect(r.status).toBe(503)
    await Promise.all(espera)
    expect(cache.put).not.toHaveBeenCalled()
  })

  it('o token não aparece na resposta de erro', async () => {
    vi.stubGlobal('caches', { default: cacheFalso() })
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('falhou com segredo-123') }))
    const { ctx } = contexto()
    expect(await (await onRequestGet(ctx)).text()).not.toContain('segredo-123')
  })

  it('sem IG_TOKEN e sem IG_KV (projeto ainda sem configurar): 503 sem chamar a Meta', async () => {
    vi.stubGlobal('caches', { default: cacheFalso() })
    const f = vi.fn()
    vi.stubGlobal('fetch', f)
    const { ctx } = contexto({})
    const r = await onRequestGet(ctx)
    expect(r.status).toBe(503)
    expect(f).not.toHaveBeenCalled()
  })
})
