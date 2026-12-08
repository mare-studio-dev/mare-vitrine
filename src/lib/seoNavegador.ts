import type { MetaPagina } from './seo'

/** No navegador: atualiza título e metas ao trocar de rota. */
export function aplicarMeta(meta: MetaPagina): void {
  document.title = meta.titulo
  const definir = (seletor: string, atributo: string, valor: string) =>
    document.querySelector(seletor)?.setAttribute(atributo, valor)
  definir('meta[name="description"]', 'content', meta.descricao)
  definir('meta[property="og:title"]', 'content', meta.titulo)
  definir('meta[property="og:description"]', 'content', meta.descricao)
  definir('meta[property="og:url"]', 'content', meta.url)
  definir('link[rel="canonical"]', 'href', meta.url)
}
