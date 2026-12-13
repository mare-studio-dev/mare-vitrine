import { describe, expect, test } from 'vitest'
import exemplo from '../../public/instagram-exemplo.json'
import { validarResposta } from './instagram'

const post = (extra: Record<string, unknown> = {}) => ({
  id: '1',
  tipo: 'imagem',
  imagem: 'https://cdn.exemplo.com/a.jpg',
  link: 'https://www.instagram.com/p/abc/',
  legenda: 'Oi',
  data: '2026-12-13T10:00:00-03:00',
  ...extra,
})
const resposta = (posts: unknown[]) => ({
  perfil: { usuario: 'marestudio.dev', foto: 'https://cdn.exemplo.com/f.jpg', totalPosts: 4 },
  posts,
})

describe('validarResposta', () => {
  test('aceita a resposta de exemplo', () => {
    expect(validarResposta(exemplo)?.posts.length).toBe(4)
  })

  test('rejeita não-objeto, sem perfil e posts não-array', () => {
    expect(validarResposta(null)).toBeNull()
    expect(validarResposta('x')).toBeNull()
    expect(validarResposta({ posts: [post()] })).toBeNull()
    expect(validarResposta({ ...resposta([]), posts: 'x' })).toBeNull()
  })

  test('descarta post com imagem não-https ou link fora de instagram.com', () => {
    const r = validarResposta(
      resposta([
        post({ id: 'a', imagem: 'http://x.com/a.jpg' }),
        post({ id: 'b', link: 'https://evil.com/p/1' }),
        post({ id: 'c', link: 'https://instagram.com.evil.com/p/1' }),
        post({ id: 'd' }),
      ]),
    )
    expect(r?.posts.map((p) => p.id)).toEqual(['d'])
  })

  test('sem nenhum post válido devolve null', () => {
    expect(validarResposta(resposta([]))).toBeNull()
    expect(validarResposta(resposta([post({ imagem: 'ftp://x' })]))).toBeNull()
  })

  test('legenda cortada em 120 caracteres com reticências', () => {
    const r = validarResposta(resposta([post({ legenda: 'a'.repeat(300) })]))
    expect(r?.posts[0].legenda).toHaveLength(120)
    expect(r?.posts[0].legenda.endsWith('…')).toBe(true)
  })

  test('no máximo 12 posts, vídeo mais recente primeiro, demais por data decrescente', () => {
    const posts = Array.from({ length: 15 }, (_, i) =>
      post({ id: `p${i}`, data: `2026-12-${String(i + 1).padStart(2, '0')}T10:00:00Z` }),
    )
    posts.push(post({ id: 'v1', tipo: 'video', data: '2026-11-01T10:00:00Z' }))
    posts.push(post({ id: 'v2', tipo: 'video', data: '2026-11-05T10:00:00Z' }))
    const r = validarResposta(resposta(posts))
    expect(r?.posts).toHaveLength(12)
    expect(r?.posts[0].id).toBe('v2')
    expect(r?.posts[1].id).toBe('p14')
    expect(r?.posts[2].id).toBe('p13')
  })

  test('aceita imagem relativa', () => {
    const r = validarResposta(
      resposta([
        post({ id: 'a', imagem: '/instagram-exemplo/a.webp' }),
        post({ id: 'b', imagem: '/api/instagram/midia?u=abc' }),
        post({ id: 'c', imagem: '//evil.com/a.jpg' }),
      ]),
    )
    expect(r?.posts.map((p) => p.id).sort()).toEqual(['a', 'b'])
  })

  test('rejeita caminho relativo com barra invertida', () => {
    expect(validarResposta(resposta([post({ imagem: '/\\evil.com/a.jpg' })]))).toBeNull()
  })

  test('corta a legenda por pontos de código, sem partir emoji', () => {
    const legenda = 'a'.repeat(118) + '😀😀😀'
    const r = validarResposta(resposta([post({ legenda })]))
    const saida = r?.posts[0].legenda ?? ''
    expect(saida.endsWith('…')).toBe(true)
    expect(saida).not.toMatch(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/)
  })

  test('perfil sem foto continua válido', () => {
    const base = resposta([post()])
    const r = validarResposta({ ...base, perfil: { usuario: 'u', totalPosts: 4 } })
    expect(r).not.toBeNull()
    expect(r?.perfil.foto).toBeUndefined()
    const invalida = validarResposta({ ...base, perfil: { usuario: 'u', foto: '', totalPosts: 4 } })
    expect(invalida).not.toBeNull()
    expect(invalida?.perfil.foto).toBeUndefined()
  })

  test('totalPosts precisa ser inteiro não negativo', () => {
    const com = (totalPosts: number) => ({
      perfil: { usuario: 'u', foto: 'https://cdn.exemplo.com/f.jpg', totalPosts },
      posts: [post()],
    })
    expect(validarResposta(com(Infinity))?.perfil.totalPosts).toBe(1)
    expect(validarResposta(com(3.5))?.perfil.totalPosts).toBe(1)
    expect(validarResposta(com(7))?.perfil.totalPosts).toBe(7)
  })
})
