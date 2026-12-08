import { describe, expect, test } from 'vitest'
import { config } from '../config'
import { htmlComMeta, metaDaRota, tagsMeta } from './seo'

describe('metaDaRota', () => {
  test('home usa o SEO padrão', () => {
    const m = metaDaRota('home')
    expect(m.titulo).toBe(config.seo.titulo)
    expect(m.url).toBe('https://mare-studio.pages.dev/')
  })

  test('página de segmento usa título e subtítulo do segmento', () => {
    const m = metaDaRota('segmento', 'pousada')
    expect(m.titulo).toBe('Sites para pousadas do litoral norte de SC | Maré Studio')
    expect(m.descricao).toBe(config.segmentos[1].paginaSegmento.subtitulo)
    expect(m.url).toBe('https://mare-studio.pages.dev/modelos/pousada/')
  })

  test('/modelos tem título próprio', () => {
    expect(metaDaRota('modelos').titulo).toBe(config.seo.modelos.titulo)
  })
})

describe('tagsMeta e htmlComMeta', () => {
  const meta = { titulo: 'A "B" & <C>', descricao: 'Desc', url: 'https://x.test/a' }

  test('gera Open Graph com imagem absoluta e locale', () => {
    const tags = tagsMeta(meta)
    expect(tags).toContain('<meta property="og:locale" content="pt_BR">')
    expect(tags).toContain('<meta property="og:image" content="https://mare-studio.pages.dev/og-image.jpg">')
    expect(tags).toContain('<meta property="og:url" content="https://x.test/a">')
  })

  test('escapa aspas e sinais no conteúdo', () => {
    const tags = tagsMeta(meta)
    expect(tags).toContain('<title>A &quot;B&quot; &amp; &lt;C&gt;</title>')
    expect(tags).not.toContain('"B"')
  })

  test('substitui só o bloco marcado do HTML', () => {
    const html = '<head><meta charset="UTF-8"><!-- seo:inicio --><title>velho</title><!-- seo:fim --></head>'
    const novo = htmlComMeta(html, meta)
    expect(novo).toContain('<meta charset="UTF-8">')
    expect(novo).not.toContain('velho')
    expect(novo).toContain('<!-- seo:inicio -->')
    expect(novo.match(/<title>/g)).toHaveLength(1)
  })
})

test('/modelos usa a URL com barra final, que é a que o Cloudflare Pages serve', () => {
  // O Pages redireciona /modelos/pousada para /modelos/pousada/; og:url e canonical apontam para o destino final.
  expect(metaDaRota('modelos').url).toBe('https://mare-studio.pages.dev/modelos/')
})
