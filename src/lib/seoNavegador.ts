import type { MetaPagina } from './seo'

/** Cria, atualiza ou remove uma tag do <head>: a página 404 não tem canonical e é a única com noindex. */
function sincronizar(seletor: string, tag: 'meta' | 'link', fixos: Record<string, string>, atributo: string, valor?: string) {
  let el = document.querySelector(seletor)
  if (!valor) return el?.remove()
  if (!el) {
    el = document.createElement(tag)
    for (const [nome, v] of Object.entries(fixos)) el.setAttribute(nome, v)
    document.head.appendChild(el)
  }
  el.setAttribute(atributo, valor)
}

/** No navegador: atualiza título e metas ao trocar de rota. */
export function aplicarMeta(meta: MetaPagina): void {
  document.title = meta.titulo
  const definir = (seletor: string, atributo: string, valor: string) =>
    document.querySelector(seletor)?.setAttribute(atributo, valor)
  definir('meta[name="description"]', 'content', meta.descricao)
  definir('meta[property="og:title"]', 'content', meta.titulo)
  definir('meta[property="og:description"]', 'content', meta.descricao)
  sincronizar('meta[property="og:url"]', 'meta', { property: 'og:url' }, 'content', meta.url)
  sincronizar('link[rel="canonical"]', 'link', { rel: 'canonical' }, 'href', meta.url)
  sincronizar('meta[name="robots"]', 'meta', { name: 'robots' }, 'content', meta.naoIndexar ? 'noindex' : undefined)
}
