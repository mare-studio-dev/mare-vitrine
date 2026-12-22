import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { config } from './src/config.ts'
import { htmlComMeta, metaDaRota, robotsTxt, sitemapXml } from './src/lib/seo.ts'

/**
 * A prévia de link do WhatsApp não executa JavaScript: ela lê só o HTML.
 * Este plugin preenche as metas da home no index.html e, no build, gera
 * modelos/index.html e modelos/<slug>/index.html com o título e a descrição de cada página,
 * além de 404.html, sitemap.xml e robots.txt.
 * O Cloudflare Pages entrega esses arquivos direto (sem a barra final,
 * redireciona com 308 para a versão com barra). Não há fallback de SPA: o resto cai no 404.html.
 */
function seoPorRota(): Plugin {
  return {
    name: 'seo-por-rota',
    transformIndexHtml: (html) => htmlComMeta(html, metaDaRota('home')),
    generateBundle: {
      // Depois do plugin de HTML do Vite, para o index.html final já estar no bundle.
      order: 'post',
      handler(_opcoes, bundle) {
      const indice = bundle['index.html']
      if (!indice || indice.type !== 'asset') return
      const html = String(indice.source)
      // As views de /modelos são carregadas sob demanda e o app só monta depois delas
      // (main.ts). Sem aviso no HTML, o navegador só pediria o arquivo da view depois de
      // rodar o JS principal: um pedido a mais em sequência antes da primeira pintura.
      const preCarga = (view: string) => {
        const chunk = Object.values(bundle).find(
          (c) => c.type === 'chunk' && c.facadeModuleId?.endsWith(`/src/views/${view}.vue`),
        )
        if (!chunk || chunk.type !== 'chunk') return ''
        const css = [...(chunk.viteMetadata?.importedCss ?? [])]
        return [
          `<link rel="modulepreload" crossorigin href="/${chunk.fileName}">`,
          ...css.map((arquivo) => `<link rel="stylesheet" crossorigin href="/${arquivo}">`),
        ]
          .map((tag) => `    ${tag}\n`)
          .join('')
      }
      const comPreCarga = (pagina: string, view: string) => pagina.replace('  </head>', `${preCarga(view)}  </head>`)
      const paginas = [
        { arquivo: 'modelos/index.html', meta: metaDaRota('modelos'), view: 'ModelosView' },
        ...config.segmentos.map((s) => ({
          arquivo: `modelos/${s.slug}/index.html`,
          meta: metaDaRota('segmento', s.slug),
          view: 'SegmentoView',
        })),
      ]
      for (const { arquivo, meta, view } of paginas) {
        this.emitFile({ type: 'asset', fileName: arquivo, source: comPreCarga(htmlComMeta(html, meta), view) })
      }
      // Com um 404.html, o Pages deixa de devolver a home em endereço inexistente e responde 404.
      this.emitFile({
        type: 'asset',
        fileName: '404.html',
        source: comPreCarga(htmlComMeta(html, metaDaRota('nao-encontrada')), 'NaoEncontradaView'),
      })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml() })
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt() })
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss(), seoPorRota()],
  test: {
    environment: 'jsdom',
  },
})
