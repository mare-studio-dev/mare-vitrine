// Título, descrição e Open Graph de cada rota. Usado no navegador (afterEach do router)
// e no build (vite.config.ts gera um index.html por rota, porque a prévia do link
// no WhatsApp não executa JavaScript).
import { config } from '../config.ts'

export interface MetaPagina {
  titulo: string
  descricao: string
  /** Ausente na página 404, que não tem endereço próprio. */
  url?: string
  /** Fica fora do índice do Google. */
  naoIndexar?: boolean
  /** JSON-LD (só na home). */
  dados?: object
}

/** Nome do site nos resultados do Google; sem isto ele pode mostrar o nome da hospedagem. */
function dadosDoSite() {
  const { seo, marca } = config
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: marca.nome,
    alternateName: ['Mare Studio', new URL(seo.url).hostname],
    url: `${seo.url}/`,
  }
}

/** Negócio local que atende a região, sem endereço. */
export function dadosEstruturados() {
  const { seo, marca, whatsapp, instagram } = config
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: marca.nome,
    description: seo.descricao,
    url: `${seo.url}/`,
    image: seo.url + seo.imagem.src,
    telephone: `+${whatsapp.numero}`,
    areaServed: seo.cidadesAtendidas.map((name) => ({ '@type': 'City', name })),
    sameAs: [instagram.url],
  }
}

export function metaDaRota(nome: string | undefined, slug?: string): MetaPagina {
  const { seo } = config
  if (nome === 'segmento') {
    const s = config.segmentos.find((seg) => seg.slug === slug)
    if (s) {
      return {
        titulo: s.paginaSegmento.titulo.replace(/\.$/, '') + seo.sufixo,
        descricao: s.paginaSegmento.subtitulo,
        // Com barra final: o Cloudflare Pages serve modelos/<slug>/index.html em /modelos/<slug>/.
        url: `${seo.url}/modelos/${s.slug}/`,
      }
    }
  }
  if (nome === 'modelos' || nome === 'segmento') {
    return { ...seo.modelos, url: `${seo.url}/modelos/` }
  }
  if (nome === 'nao-encontrada') {
    return { ...config.paginaNaoEncontrada.meta, naoIndexar: true }
  }
  return { titulo: seo.titulo, descricao: seo.descricao, url: `${seo.url}/`, dados: [dadosDoSite(), dadosEstruturados()] }
}

const escapar = (texto: string) =>
  texto.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function tagsMeta(meta: MetaPagina): string {
  const { seo, marca } = config
  const t = escapar(meta.titulo)
  const d = escapar(meta.descricao)
  const imagem = seo.url + seo.imagem.src
  return [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}">`,
    meta.naoIndexar ? '<meta name="robots" content="noindex">' : '',
    meta.url ? `<link rel="canonical" href="${meta.url}">` : '',
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${escapar(marca.nome)}">`,
    `<meta property="og:locale" content="pt_BR">`,
    `<meta property="og:title" content="${t}">`,
    `<meta property="og:description" content="${d}">`,
    meta.url ? `<meta property="og:url" content="${meta.url}">` : '',
    `<meta property="og:image" content="${imagem}">`,
    `<meta property="og:image:width" content="${seo.imagem.largura}">`,
    `<meta property="og:image:height" content="${seo.imagem.altura}">`,
    `<meta property="og:image:alt" content="${escapar(seo.imagem.alt)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    // O "<" vira \u003c para o conteúdo não conseguir fechar a tag script.
    meta.dados
      ? `<script type="application/ld+json">${JSON.stringify(meta.dados).replace(/</g, '\\u003c')}</script>`
      : '',
  ]
    .filter(Boolean)
    .join('\n    ')
}

const BLOCO = /<!-- seo:inicio -->[\s\S]*?<!-- seo:fim -->/

/** Troca o bloco entre os marcadores seo:inicio e seo:fim do index.html. */
export function htmlComMeta(html: string, meta: MetaPagina): string {
  return html.replace(BLOCO, `<!-- seo:inicio -->\n    ${tagsMeta(meta)}\n    <!-- seo:fim -->`)
}

/** Endereços públicos do site, com a barra final que o Pages usa (sem ela, ele redireciona). */
function enderecosDoSite(): string[] {
  const paginas = [
    metaDaRota('home'),
    metaDaRota('modelos'),
    ...config.segmentos.map((s) => metaDaRota('segmento', s.slug)),
  ]
  return paginas.map((m) => m.url!)
}

/** sitemap.xml gerado no build a partir do config. */
export function sitemapXml(): string {
  const itens = enderecosDoSite()
    .map((url) => `  <url><loc>${url}</loc></url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${itens}\n</urlset>\n`
}

/** robots.txt: sem ele, o Pages devolvia o index.html no lugar e o Lighthouse acusava erro. */
export function robotsTxt(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${config.seo.url}/sitemap.xml\n`
}
