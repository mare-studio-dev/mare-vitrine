import { describe, expect, test } from 'vitest'
import { config } from '../config'
import { dadosEstruturados, htmlComMeta, metaDaRota, robotsTxt, sitemapXml, tagsMeta } from './seo'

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

describe('robots.txt e sitemap.xml', () => {
  test('sitemap lista home, /modelos/ e cada segmento, com barra final', () => {
    const xml = sitemapXml()
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true)
    const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
    expect(urls).toEqual([
      'https://mare-studio.pages.dev/',
      'https://mare-studio.pages.dev/modelos/',
      ...config.segmentos.map((s) => `https://mare-studio.pages.dev/modelos/${s.slug}/`),
    ])
  })

  test('robots libera tudo e aponta o sitemap', () => {
    expect(robotsTxt()).toBe('User-agent: *\nAllow: /\n\nSitemap: https://mare-studio.pages.dev/sitemap.xml\n')
  })
})

describe('SEO local', () => {
  test('o título da home diz o que o estúdio faz e onde', () => {
    expect(metaDaRota('home').titulo).toBe('Criação de sites em Joinville | Maré Studio')
  })

  test('só a home leva os dados estruturados do negócio', () => {
    expect(tagsMeta(metaDaRota('home'))).toContain('<script type="application/ld+json">')
    for (const meta of [metaDaRota('modelos'), metaDaRota('segmento', 'pousada'), metaDaRota('nao-encontrada')]) {
      expect(tagsMeta(meta)).not.toContain('ld+json')
    }
  })

  test('negócio que atende a região, sem endereço', () => {
    const dados = dadosEstruturados()
    expect(dados['@type']).toBe('ProfessionalService')
    expect(dados.name).toBe('Maré Studio')
    expect(dados.telephone).toBe('+5547999518848')
    expect(dados.areaServed.map((c) => c.name)).toContain('Joinville')
    expect(dados).not.toHaveProperty('address')
  })

  test('o JSON não consegue fechar a tag script', () => {
    const tags = tagsMeta({ ...metaDaRota('home'), dados: { x: '</script>' } })
    expect(tags.match(/<\/script>/g)).toHaveLength(1)
  })

  test('página não encontrada fica fora do índice e sem canonical', () => {
    const tags = tagsMeta(metaDaRota('nao-encontrada'))
    expect(tags).toContain('<meta name="robots" content="noindex">')
    expect(tags).not.toContain('rel="canonical"')
    expect(tags).not.toContain('og:url')
  })
})

describe('nome do site no Google', () => {
  test('a home declara WebSite com o nome do estúdio, sem isso o Google usou "Cloudflare"', () => {
    const tags = tagsMeta(metaDaRota('home'))
    const json = tags.match(/<script type="application\/ld\+json">(.*)<\/script>/)![1]
    expect(JSON.parse(json)).toContainEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Maré Studio',
      alternateName: ['Mare Studio', 'mare-studio.pages.dev'],
      url: 'https://mare-studio.pages.dev/',
    })
  })
})
