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

  test('caminho desconhecido fica no endereço e mostra a página 404', async () => {
    await router.push('/nao-existe')
    expect(router.currentRoute.value.fullPath).toBe('/nao-existe')
    expect(router.currentRoute.value.name).toBe('nao-encontrada')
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

describe('SEO da página 404', () => {
  test('entra com noindex e sem canonical, e sai limpo na próxima rota', async () => {
    document.head.innerHTML = '<meta name="description" content="x">'
    await router.push('/outra-que-nao-existe')
    expect(document.querySelector('meta[name="robots"]')!.getAttribute('content')).toBe('noindex')
    expect(document.querySelector('link[rel="canonical"]')).toBeNull()
    await router.push('/modelos')
    expect(document.querySelector('meta[name="robots"]')).toBeNull()
    expect(document.querySelector('link[rel="canonical"]')!.getAttribute('href')).toBe(
      'https://mare-studio.pages.dev/modelos/',
    )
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
