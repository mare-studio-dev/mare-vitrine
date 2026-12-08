// Título, descrição e Open Graph de cada rota. Usado no navegador (afterEach do router)
// e no build (vite.config.ts gera um index.html por rota, porque a prévia do link
// no WhatsApp não executa JavaScript).
import { config } from '../config.ts'

export interface MetaPagina {
  titulo: string
  descricao: string
  url: string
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
  return { titulo: seo.titulo, descricao: seo.descricao, url: `${seo.url}/` }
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
    `<link rel="canonical" href="${meta.url}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${escapar(marca.nome)}">`,
    `<meta property="og:locale" content="pt_BR">`,
    `<meta property="og:title" content="${t}">`,
    `<meta property="og:description" content="${d}">`,
    `<meta property="og:url" content="${meta.url}">`,
    `<meta property="og:image" content="${imagem}">`,
    `<meta property="og:image:width" content="${seo.imagem.largura}">`,
    `<meta property="og:image:height" content="${seo.imagem.altura}">`,
    `<meta property="og:image:alt" content="${escapar(seo.imagem.alt)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ].join('\n    ')
}

const BLOCO = /<!-- seo:inicio -->[\s\S]*?<!-- seo:fim -->/

/** Troca o bloco entre os marcadores seo:inicio e seo:fim do index.html. */
export function htmlComMeta(html: string, meta: MetaPagina): string {
  return html.replace(BLOCO, `<!-- seo:inicio -->\n    ${tagsMeta(meta)}\n    <!-- seo:fim -->`)
}
