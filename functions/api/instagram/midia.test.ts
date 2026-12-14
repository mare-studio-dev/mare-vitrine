import { afterEach, describe, expect, it, vi } from 'vitest'
import { onRequestGet } from './midia'

const chamar = (u: string | null, headers: Record<string, string> = {}) => {
  const url = 'https://site.test/api/instagram/midia' + (u === null ? '' : '?u=' + encodeURIComponent(u))
  return onRequestGet({ request: new Request(url, { headers }) } as never)
}

afterEach(() => vi.unstubAllGlobals())

describe('/api/instagram/midia', () => {
  it('sem u ou com host fora da allowlist responde 400 e não busca nada', async () => {
    const f = vi.fn()
    vi.stubGlobal('fetch', f)
    expect((await chamar(null)).status).toBe(400)
    expect((await chamar('https://evil.com/a.jpg')).status).toBe(400)
    expect((await chamar('http://scontent.cdninstagram.com/a.jpg')).status).toBe(400)
    expect(f).not.toHaveBeenCalled()
  })

  it('repassa corpo em stream, status e cabeçalhos de mídia, com cache de 1 hora', async () => {
    const corpo = new ReadableStream()
    const f = vi.fn(
      async () =>
        new Response(corpo, {
          status: 206,
          headers: {
            'Content-Type': 'video/mp4',
            'Content-Length': '10',
            'Content-Range': 'bytes 0-9/100',
            'Accept-Ranges': 'bytes',
            'Set-Cookie': 'x=1',
          },
        }),
    )
    vi.stubGlobal('fetch', f)
    const r = await chamar('https://video.cdninstagram.com/b.mp4', { Range: 'bytes=0-9' })
    expect(r.status).toBe(206)
    expect(r.body).toBe(corpo)
    expect(r.headers.get('Content-Type')).toBe('video/mp4')
    expect(r.headers.get('Content-Length')).toBe('10')
    expect(r.headers.get('Content-Range')).toBe('bytes 0-9/100')
    expect(r.headers.get('Accept-Ranges')).toBe('bytes')
    expect(r.headers.get('Set-Cookie')).toBeNull()
    expect(r.headers.get('Cache-Control')).toBe('public, max-age=3600')
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://video.cdninstagram.com/b.mp4')
    expect(new Headers(init.headers).get('Range')).toBe('bytes=0-9')
  })

  it('não repassa Range quando o pedido não tem', async () => {
    const f = vi.fn(async () => new Response('x', { headers: { 'Content-Type': 'image/jpeg' } }))
    vi.stubGlobal('fetch', f)
    await chamar('https://scontent.cdninstagram.com/a.jpg')
    const init = (f.mock.calls[0] as unknown as [string, RequestInit])[1]
    expect(new Headers(init?.headers).get('Range')).toBeNull()
  })

  it('upstream com erro vira 502 sem cache e sem detalhes', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('segredo', { status: 403 })))
    const r = await chamar('https://scontent.cdninstagram.com/a.jpg')
    expect(r.status).toBe(502)
    expect(r.headers.get('Cache-Control')).toBe('no-store')
    expect(await r.text()).not.toContain('segredo')
  })

  it('falha de rede vira 502', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('rede') }))
    expect((await chamar('https://scontent.cdninstagram.com/a.jpg')).status).toBe(502)
  })

  it('não segue redirecionamento (evita escapar da allowlist)', async () => {
    const f = vi.fn(async () => new Response(null, { status: 302, headers: { Location: 'https://evil.com/' } }))
    vi.stubGlobal('fetch', f)
    expect((await chamar('https://scontent.cdninstagram.com/a.jpg')).status).toBe(502)
    expect((f.mock.calls[0] as unknown as [string, RequestInit])[1].redirect).toBe('manual')
  })

  it('só repassa image/* e video/*; outro Content-Type vira 502', async () => {
    for (const tipo of ['text/html', 'application/javascript', 'image/svg+xml', '']) {
      vi.stubGlobal('fetch', vi.fn(async () => new Response('<script>x</script>', { headers: tipo ? { 'Content-Type': tipo } : {} })))
      const r = await chamar('https://scontent.cdninstagram.com/a.jpg')
      expect(r.status, tipo || '(sem tipo)').toBe(502)
      expect(await r.text()).not.toContain('<script>')
    }
  })

  it('mídia aceita sai com nosniff e CSP que bloqueia tudo', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('x', { headers: { 'Content-Type': 'image/jpeg' } })))
    const r = await chamar('https://scontent.cdninstagram.com/a.jpg')
    expect(r.status).toBe(200)
    expect(r.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(r.headers.get('Content-Security-Policy')).toBe("default-src 'none'")
  })
})
