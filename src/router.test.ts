import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'
import App from './App.vue'
import { config } from './config'
import router from './router'

const decodificar = (href: string) => decodeURIComponent(href.split('?text=')[1] ?? '')

describe('rotas', () => {
  test('/modelos/:segmento existente abre a página do segmento', async () => {
    await router.push('/modelos/pousada')
    expect(router.currentRoute.value.fullPath).toBe('/modelos/pousada')
  })

  test('slug inexistente redireciona para /modelos', async () => {
    await router.push('/modelos/xyz')
    expect(router.currentRoute.value.fullPath).toBe('/modelos')
  })

  test('caminho desconhecido volta para a home', async () => {
    await router.push('/nao-existe')
    expect(router.currentRoute.value.fullPath).toBe('/')
  })

  test('na página do segmento, todo botão de WhatsApp usa a mensagem do segmento', async () => {
    await router.push('/modelos/estetica')
    const w = mount(App, { global: { plugins: [router] }, attachTo: document.body })
    await flushPromises()
    const links = w.findAll('a[href*="wa.me"]')
    expect(links.length).toBeGreaterThanOrEqual(3)
    const msg = config.segmentos.find((s) => s.slug === 'estetica')!.paginaSegmento.mensagemWhatsApp
    for (const a of links) expect(decodificar(a.attributes('href')!)).toBe(msg)
    w.unmount()
  })
})

describe('SEO ao navegar', () => {
  test('título e descrição mudam com a rota', async () => {
    document.head.innerHTML = '<meta name="description" content="x"><meta property="og:title" content="x">'
    await router.push('/modelos/confeitaria')
    expect(document.title).toBe('Sites para confeitarias de Joinville | Maré Studio')
    expect(document.querySelector('meta[name="description"]')!.getAttribute('content')).toBe(
      config.segmentos[0].paginaSegmento.subtitulo,
    )
    expect(document.querySelector('meta[property="og:title"]')!.getAttribute('content')).toBe(document.title)
  })
})

describe('âncoras', () => {
  test('a seção para logo abaixo do cabeçalho fixo, sem ficar escondida atrás dele', async () => {
    const cabecalho = document.createElement('header')
    Object.defineProperty(cabecalho, 'offsetHeight', { value: 64 })
    document.body.appendChild(cabecalho)
    type Rota = Parameters<NonNullable<typeof router.options.scrollBehavior>>[0]
    const posicao = await router.options.scrollBehavior!(
      router.resolve('/#precos') as unknown as Rota,
      router.resolve('/modelos') as unknown as Rota,
      null,
    )
    expect(posicao).toMatchObject({ el: '#precos', top: 80 })
    cabecalho.remove()
  })
})
