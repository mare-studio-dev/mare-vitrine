import { afterEach, describe, expect, test, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { instalarTransicaoDePagina } from './transicaoPagina'

const Vazio = { template: '<div />' }

function montar(reduzir = false) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: Vazio },
      { path: '/modelos', component: Vazio },
    ],
  })
  const iniciar = vi.fn((atualizar: () => Promise<void>) => {
    const pronto = atualizar()
    return { finished: pronto, ready: pronto, updateCallbackDone: pronto }
  })
  Object.assign(document, { startViewTransition: iniciar })
  window.matchMedia = vi.fn(() => ({ matches: reduzir })) as unknown as typeof window.matchMedia
  instalarTransicaoDePagina(router)
  return { router, iniciar }
}

afterEach(() => {
  delete (document as { startViewTransition?: unknown }).startViewTransition
})

describe('transição entre páginas', () => {
  test('anima quando a página muda e termina com a nova página no lugar', async () => {
    const { router, iniciar } = montar()
    await router.push('/')
    expect(iniciar).not.toHaveBeenCalled() // primeira carga: sem animação
    await router.push('/modelos')
    expect(iniciar).toHaveBeenCalledTimes(1)
    expect(router.currentRoute.value.path).toBe('/modelos')
  })

  test('não anima ao pular para uma seção da mesma página', async () => {
    const { router, iniciar } = montar()
    await router.push('/')
    await router.push('/#precos')
    expect(iniciar).not.toHaveBeenCalled()
  })

  test('com movimento reduzido, troca na hora', async () => {
    const { router, iniciar } = montar(true)
    await router.push('/')
    await router.push('/modelos')
    expect(iniciar).not.toHaveBeenCalled()
    expect(router.currentRoute.value.path).toBe('/modelos')
  })

  test('sem suporte no navegador, troca na hora', async () => {
    const { router, iniciar } = montar()
    delete (document as { startViewTransition?: unknown }).startViewTransition
    await router.push('/')
    await router.push('/modelos')
    expect(iniciar).not.toHaveBeenCalled()
    expect(router.currentRoute.value.path).toBe('/modelos')
  })
})
