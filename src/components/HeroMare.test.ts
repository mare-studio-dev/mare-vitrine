import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { nextTick } from 'vue'
import { config } from '../config'
import router from '../router'
import HeroMare from './HeroMare.vue'

afterEach(() => vi.useRealTimers())

const comVideo = { ...config.hero, video: { webm: '/videos/ondas.webm', mp4: '/videos/ondas.mp4' } }

function montar(extra: { hero?: typeof comVideo; reduzirMovimento?: boolean } = {}) {
  return mount(HeroMare, {
    props: {
      hero: extra.hero ?? config.hero,
      seletor: config.seletor,
      segmentos: config.segmentos,
      ativo: 'confeitaria',
      modelo: config.segmentos[0].modeloExemplo,
      ocupado: false,
      linkWhatsApp: '#',
      rotuloExemplo: 'Modelo de exemplo',
      reduzirMovimento: extra.reduzirMovimento ?? false,
    },
    global: { plugins: [router] },
  })
}

test('aplica o progresso direto nos elementos que se movem', () => {
  const w = montar()
  ;(w.vm as unknown as { aplicar: (p: number) => void }).aplicar(1)
  expect((w.get('.celular').element as HTMLElement).style.transform).toContain('translateY(0%)')
  expect((w.get('.seletor').element as HTMLElement).style.opacity).toBe('1')
  expect((w.get('.texto').element as HTMLElement).style.opacity).toBe('0')
  expect((w.get('.cortina.cima').element as HTMLElement).style.transform).toBe('translateY(0%)')
})

test('não usa variável CSS herdada para o progresso', () => {
  // Uma variável no <section> força o recálculo de estilo de todo o hero a cada quadro.
  const w = montar()
  ;(w.vm as unknown as { aplicar: (p: number) => void }).aplicar(0.5)
  expect(w.get('#hero').attributes('style') ?? '').not.toContain('--p')
})

test('botões do título não recebem clique depois que somem', () => {
  // Achado da revisão: com p=1 o link do WhatsApp invisível ainda era clicável.
  const w = montar()
  const vm = w.vm as unknown as { aplicar: (p: number) => void }
  const texto = w.get('.texto').element as HTMLElement
  vm.aplicar(1)
  expect(texto.style.pointerEvents).toBe('none')
  vm.aplicar(0)
  expect(texto.style.pointerEvents).toBe('')
})

test('o vídeo das ondas só entra depois da carga, por cima da foto', async () => {
  vi.useFakeTimers()
  const w = montar({ hero: comVideo })
  expect(w.find('video').exists()).toBe(false)
  expect(w.find('.foto img').exists()).toBe(true)
  vi.advanceTimersByTime(700)
  await nextTick()
  const v = w.get('video')
  expect(v.attributes('aria-hidden')).toBe('true')
  expect(v.element.hasAttribute('muted') || (v.element as HTMLVideoElement).muted).toBe(true)
  expect(v.findAll('source').map((s) => s.attributes('type'))).toEqual(['video/webm', 'video/mp4'])
})

test('com reduzir movimento o hero fica só com a foto', async () => {
  vi.useFakeTimers()
  const w = montar({ hero: comVideo, reduzirMovimento: true })
  vi.advanceTimersByTime(2000)
  await nextTick()
  expect(w.find('video').exists()).toBe(false)
})

test('liga reduzir movimento com o vídeo já tocando: ele sai', async () => {
  vi.useFakeTimers()
  const w = montar({ hero: comVideo })
  vi.advanceTimersByTime(700)
  await nextTick()
  expect(w.find('video').exists()).toBe(true)
  await w.setProps({ reduzirMovimento: true })
  expect(w.find('video').exists()).toBe(false)
})

test('foto some quando o vídeo está tocando', async () => {
  vi.useFakeTimers()
  const w = montar({ hero: comVideo })
  // Antes de começar, a foto é o que se vê.
  expect(w.get('.foto img').classes()).not.toContain('escondida')
  vi.advanceTimersByTime(700)
  await nextTick()
  // Vídeo montado mas ainda sem tocar (carregando): a foto continua visível.
  expect(w.get('.foto img').classes()).not.toContain('escondida')
  await w.get('video').trigger('playing')
  expect(w.get('.foto img').classes()).toContain('escondida')
  // Reduzir movimento derruba o vídeo e a foto volta.
  await w.setProps({ reduzirMovimento: true })
  expect(w.get('.foto img').classes()).not.toContain('escondida')
})

test('retanguloCelular devolve a caixa do celular do hero', () => {
  const w = montar()
  const r = (w.vm as unknown as { retanguloCelular: () => DOMRect }).retanguloCelular()
  expect(r).toBeDefined()
  expect(typeof r.width).toBe('number')
})

test('celularOculto esconde o celular do hero (visibility, sem mexer no transform)', async () => {
  const w = montar()
  expect(w.get('.celular').classes()).not.toContain('oculto')
  await w.setProps({ celularOculto: true })
  expect(w.get('.celular').classes()).toContain('oculto')
})
