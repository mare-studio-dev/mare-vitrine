import { describe, expect, it, vi } from 'vitest'
import { hostPermitido, montarResposta, precisaRenovar, responderInstagram } from './instagramMeta'
import type { MidiaMeta, PerfilMeta } from './instagramMeta'
import type { RespostaInstagram } from '../../src/lib/instagram'

const perfil: PerfilMeta = {
  username: 'marestudio.dev',
  profile_picture_url: 'https://scontent.cdninstagram.com/perfil.jpg',
  media_count: 7,
}
const proxy = (u: string) => '/api/instagram/midia?u=' + encodeURIComponent(u)

const midias: MidiaMeta[] = [
  {
    id: '1',
    media_type: 'IMAGE',
    media_url: 'https://scontent.cdninstagram.com/a.jpg',
    permalink: 'https://www.instagram.com/p/AAA/',
    caption: 'Legenda da imagem',
    timestamp: '2026-12-10T10:00:00+0000',
  },
  {
    id: '2',
    media_type: 'VIDEO',
    media_url: 'https://video.cdninstagram.com/b.mp4',
    thumbnail_url: 'https://scontent.cdninstagram.com/b.jpg',
    permalink: 'https://www.instagram.com/reel/BBB/',
    timestamp: '2026-12-09T10:00:00+0000',
  },
  {
    id: '3',
    media_type: 'CAROUSEL_ALBUM',
    media_url: 'https://scontent.cdninstagram.com/capa-que-nao-vale.jpg',
    permalink: 'https://www.instagram.com/p/CCC/',
    caption: 'Carrossel',
    timestamp: '2026-12-08T10:00:00+0000',
    children: {
      data: [
        { media_type: 'IMAGE', media_url: 'https://scontent.cdninstagram.com/c1.jpg' },
        { media_type: 'IMAGE', media_url: 'https://scontent.cdninstagram.com/c2.jpg' },
      ],
    },
  },
]

describe('montarResposta', () => {
  it('IMAGE, VIDEO e CAROUSEL_ALBUM viram imagem, video e carrossel', () => {
    const r = montarResposta(perfil, midias, proxy)
    expect(r.perfil).toEqual({ usuario: 'marestudio.dev', foto: proxy(perfil.profile_picture_url!), totalPosts: 7 })
    expect(r.posts).toEqual([
      {
        id: '1',
        tipo: 'imagem',
        imagem: proxy('https://scontent.cdninstagram.com/a.jpg'),
        link: 'https://www.instagram.com/p/AAA/',
        legenda: 'Legenda da imagem',
        data: '2026-12-10T10:00:00+0000',
      },
      {
        id: '2',
        tipo: 'video',
        imagem: proxy('https://scontent.cdninstagram.com/b.jpg'),
        video: proxy('https://video.cdninstagram.com/b.mp4'),
        link: 'https://www.instagram.com/reel/BBB/',
        legenda: '',
        data: '2026-12-09T10:00:00+0000',
      },
      {
        id: '3',
        tipo: 'carrossel',
        imagem: proxy('https://scontent.cdninstagram.com/c1.jpg'),
        link: 'https://www.instagram.com/p/CCC/',
        legenda: 'Carrossel',
        data: '2026-12-08T10:00:00+0000',
      },
    ])
  })

  it('carrossel sem imagem nos filhos usa a capa; sem nada utilizável, o post é descartado', () => {
    const base = { id: '9', media_type: 'CAROUSEL_ALBUM', permalink: 'https://www.instagram.com/p/Z/', timestamp: '2026-12-01T10:00:00+0000' } as const
    const r = montarResposta(
      perfil,
      [
        { ...base, id: '8', media_url: 'https://scontent.cdninstagram.com/capa.jpg' },
        { ...base, id: '9' },
        ...midias,
      ],
      proxy,
    )
    const ids = r.posts.map((p) => p.id)
    expect(ids).not.toContain('9')
    expect(r.posts.find((p) => p.id === '8')?.imagem).toBe(proxy('https://scontent.cdninstagram.com/capa.jpg'))
  })

  it('sem foto de perfil → 200 sem foto', async () => {
    const semFoto = { username: 'marestudio.dev', media_count: 7 } as unknown as PerfilMeta
    const r = montarResposta(semFoto, midias, proxy)
    expect('foto' in r.perfil).toBe(false)
    const resposta = await responderInstagram({
      token: async () => 't',
      fetch: (async (url: string) =>
        new Response(JSON.stringify(String(url).includes('/me/media') ? { data: midias } : semFoto), {
          status: 200,
        })) as unknown as typeof fetch,
    })
    expect(resposta.status).toBe(200)
    const corpo = (await resposta.json()) as RespostaInstagram
    expect(corpo.perfil.foto).toBeUndefined()
    expect(corpo.posts.length).toBe(3)
  })

  it('tipo desconhecido é descartado', () => {
    const r = montarResposta(perfil, [{ ...midias[0], id: 'x', media_type: 'STORY' }, midias[0]], proxy)
    expect(r.posts.map((p) => p.id)).toEqual(['1'])
  })
})

describe('precisaRenovar', () => {
  const agora = Date.UTC(2026, 11, 13)
  const dia = 86_400_000
  it('null renova', () => expect(precisaRenovar(null, agora)).toBe(true))
  it('faltando 9 dias renova', () => expect(precisaRenovar(agora + 9 * dia, agora)).toBe(true))
  it('faltando 11 dias não renova', () => expect(precisaRenovar(agora + 11 * dia, agora)).toBe(false))
  it('já vencido renova', () => expect(precisaRenovar(agora - dia, agora)).toBe(true))
})

describe('hostPermitido', () => {
  it('aceita https em subdomínio da Meta', () => {
    expect(hostPermitido('https://scontent-gru2-1.cdninstagram.com/x.jpg')).toBe(true)
    expect(hostPermitido('https://scontent.xx.fbcdn.net/v/x.jpg')).toBe(true)
  })
  it('recusa http, hosts falsos e lixo', () => {
    expect(hostPermitido('http://scontent.cdninstagram.com/x.jpg')).toBe(false)
    expect(hostPermitido('https://evil.com/?h=cdninstagram.com')).toBe(false)
    expect(hostPermitido('https://cdninstagram.com.evil.com/')).toBe(false)
    expect(hostPermitido('https://cdninstagram.com/')).toBe(false)
    expect(hostPermitido('https://evilcdninstagram.com/')).toBe(false)
    expect(hostPermitido('https://user@evil.com@x.cdninstagram.com.evil.com/')).toBe(false)
    expect(hostPermitido('nao e url')).toBe(false)
  })
  it('recusa porta, credenciais e host com ponto final; ignora maiúsculas', () => {
    expect(hostPermitido('https://a.cdninstagram.com:8443/x')).toBe(false)
    expect(hostPermitido('https://x@evil.com/')).toBe(false)
    expect(hostPermitido('https://user:pw@a.cdninstagram.com/x')).toBe(false)
    expect(hostPermitido('https://A.CDNINSTAGRAM.COM/x')).toBe(true)
    expect(hostPermitido('https://a.cdninstagram.com./x')).toBe(false)
  })
})

describe('responderInstagram', () => {
  const token = 'IGAA-segredo-123'
  const json = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status })

  it('sucesso: 200, JSON e cache de 300 s, chamando a Meta com o token', async () => {
    const fetchFalso = vi.fn(async (url: string | URL | Request) => {
      const u = String(url)
      if (u.startsWith('https://graph.instagram.com/me/media')) return json({ data: midias })
      if (u.startsWith('https://graph.instagram.com/me?')) {
        return json({ username: perfil.username, profile_picture_url: perfil.profile_picture_url, media_count: 7 })
      }
      return json({}, 404)
    })
    const r = await responderInstagram({ token: async () => token, fetch: fetchFalso as unknown as typeof fetch })
    expect(r.status).toBe(200)
    expect(r.headers.get('Content-Type')).toContain('application/json')
    expect(r.headers.get('Cache-Control')).toBe('public, max-age=300')
    const corpo = await r.text()
    expect(corpo).not.toContain(token)
    const dados = JSON.parse(corpo)
    expect(dados.perfil.usuario).toBe('marestudio.dev')
    expect(dados.posts[0].tipo).toBe('video')
    expect(dados.posts[0].imagem.startsWith('/api/instagram/midia?u=')).toBe(true)
    const urls = fetchFalso.mock.calls.map((c) => String(c[0]))
    expect(urls.some((u) => u.includes('fields=username,profile_picture_url,media_count'))).toBe(true)
    expect(urls.some((u) => u.includes('limit=12') && u.includes('children{media_type,media_url,thumbnail_url}'))).toBe(true)
    expect(urls.every((u) => u.includes('access_token=' + token) || u.includes('access_token=' + encodeURIComponent(token)))).toBe(true)
  })

  it('Meta 500: 503 sem token nem mensagem da Meta', async () => {
    const fetchFalso = async () => json({ error: { message: 'Token ' + token + ' expirou' } }, 500)
    const r = await responderInstagram({ token: async () => token, fetch: fetchFalso as unknown as typeof fetch })
    expect(r.status).toBe(503)
    expect(r.headers.get('Cache-Control')).toBe('no-store')
    const corpo = await r.text()
    expect(corpo).toBe('{"erro":"indisponivel"}')
    expect(corpo).not.toContain(token)
  })

  it('erro de rede ou de token: 503', async () => {
    const falha = async () => {
      throw new Error('rede ' + token)
    }
    const r1 = await responderInstagram({ token: async () => token, fetch: falha as unknown as typeof fetch })
    expect(r1.status).toBe(503)
    expect(await r1.text()).not.toContain(token)
    const r2 = await responderInstagram({
      token: async () => {
        throw new Error('sem token')
      },
      fetch: falha as unknown as typeof fetch,
    })
    expect(r2.status).toBe(503)
  })

  it('resposta estranha da Meta (sem posts utilizáveis): 503', async () => {
    const fetchFalso = async (url: string | URL | Request) =>
      String(url).includes('/me/media') ? json({ data: [] }) : json({ username: 'x', profile_picture_url: perfil.profile_picture_url, media_count: 0 })
    const r = await responderInstagram({ token: async () => token, fetch: fetchFalso as unknown as typeof fetch })
    expect(r.status).toBe(503)
  })

  it('sem token: 503 na hora, sem chamar a Meta', async () => {
    const fetchFalso = vi.fn()
    const r = await responderInstagram({ token: async () => null, fetch: fetchFalso as unknown as typeof fetch })
    expect(r.status).toBe(503)
    expect(fetchFalso).not.toHaveBeenCalled()
  })

  describe('log de erro (console.error) sem token', () => {
    const logs = () => {
      const espiao = vi.spyOn(console, 'error').mockImplementation(() => {})
      return {
        texto: () => espiao.mock.calls.flat().map(String).join(' | '),
        fim: () => espiao.mockRestore(),
      }
    }

    it('Meta respondendo erro registra o status', async () => {
      const l = logs()
      const fetchFalso = async () => json({ error: { message: 'Token ' + token + ' expirou' } }, 500)
      await responderInstagram({ token: async () => token, fetch: fetchFalso as unknown as typeof fetch })
      expect(l.texto()).toMatch(/^instagram: .*500/)
      expect(l.texto()).not.toContain(token)
      expect(l.texto()).not.toContain('graph.instagram.com')
      l.fim()
    })

    it('erro de rede com o token na mensagem registra sem o token', async () => {
      const l = logs()
      const falha = async () => {
        throw new Error('falhou https://graph.instagram.com/me?access_token=' + token)
      }
      await responderInstagram({ token: async () => token, fetch: falha as unknown as typeof fetch })
      expect(l.texto()).toMatch(/^instagram: /)
      expect(l.texto()).not.toContain(token)
      expect(l.texto()).not.toContain('access_token')
      l.fim()
    })

    it('resposta que não passa na validação registra o motivo', async () => {
      const l = logs()
      const fetchFalso = async (url: string | URL | Request) =>
        String(url).includes('/me/media') ? json({ data: [] }) : json({ username: 'x', media_count: 0 })
      await responderInstagram({ token: async () => token, fetch: fetchFalso as unknown as typeof fetch })
      expect(l.texto()).toMatch(/^instagram: .*valida/)
      expect(l.texto()).not.toContain(token)
      l.fim()
    })

    it('sucesso não registra nada', async () => {
      const l = logs()
      const fetchFalso = async (url: string | URL | Request) =>
        String(url).includes('/me/media') ? json({ data: midias }) : json({ username: 'x', media_count: 3 })
      const r = await responderInstagram({ token: async () => token, fetch: fetchFalso as unknown as typeof fetch })
      expect(r.status).toBe(200)
      expect(l.texto()).toBe('')
      l.fim()
    })
  })
})
