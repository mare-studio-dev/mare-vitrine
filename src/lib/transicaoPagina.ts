import { nextTick } from 'vue'
import type { Router } from 'vue-router'

type IniciarTransicao = (atualizar: () => Promise<void>) => { finished: Promise<void> }

/**
 * Troca de página com a View Transitions API: o navegador fotografa a página atual,
 * a gente troca o conteúdo e ele anima entre as duas (CSS em style.css).
 * O cabeçalho e a barra do WhatsApp têm nome próprio e ficam parados no lugar.
 *
 * Fica de fora: primeira carga, salto para seção da mesma página, movimento reduzido
 * e navegador sem suporte (troca na hora, como antes).
 */
export function instalarTransicaoDePagina(router: Router) {
  let concluir: (() => void) | null = null

  router.beforeResolve((to, from) => {
    const iniciar = (document as Document & { startViewTransition?: IniciarTransicao }).startViewTransition
    const primeiraCarga = from.matched.length === 0
    const reduzir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    if (!iniciar || primeiraCarga || reduzir || to.path === from.path) return

    // Roda depois das views sob demanda carregarem: a página antiga fica na tela até
    // a nova estar pronta, sem tela em branco no meio.
    return new Promise<void>((liberar) => {
      iniciar.call(document, () => new Promise<void>((pronto) => {
        concluir = pronto
        liberar()
      }))
    })
  })

  // Nova página já no DOM (e rolada para o lugar certo): o navegador pode animar.
  const terminar = async () => {
    if (!concluir) return
    const fim = concluir
    concluir = null
    await nextTick()
    fim()
  }
  router.afterEach(terminar)
  router.onError(terminar)
}
