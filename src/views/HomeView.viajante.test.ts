import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import CelularViajante from '../components/CelularViajante.vue'
import fixture from '../lib/__fixtures__/instagram.json'
import { validarResposta } from '../lib/instagram'
import HomeView from './HomeView.vue'

// Integração: HomeView + CelularViajante + useViajante de verdade; só o GSAP é falso.
// Cada ScrollTrigger.create guarda a configuração para o teste chamar as entradas e saídas.
interface Gatilho {
  trigger: HTMLElement
  onEnter?: (self: { isActive: boolean }) => void
  onEnterBack?: (self: { isActive: boolean }) => void
  onLeave?: (self: { isActive: boolean }) => void
  onLeaveBack?: (self: { isActive: boolean }) => void
}
const falso = vi.hoisted(() => ({ gatilhos: [] as Gatilho[], instagram: null as null | { value: unknown } }))

vi.mock('gsap', () => ({
  gsap: { registerPlugin() {}, to() {}, set() {}, killTweensOf() {} },
}))
vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: {
    create(config: Gatilho) {
      falso.gatilhos.push(config)
      return { kill() {} }
    },
    refresh() {},
  },
}))
// Os dados do Instagram entram pelo teste (sem rede nem IntersectionObserver).
vi.mock('../composables/useInstagram', async () => {
  const { ref } = await import('vue')
  const dados = ref(null)
  falso.instagram = dados
  return { useInstagram: () => ({ dados, estado: ref('esperando') }) }
})
vi.mock('vue-router', () => ({ useRoute: () => ({ name: 'home', params: {} }) }))

const Hero = defineComponent({
  name: 'HeroMare',
  props: ['ativo', 'ocupado', 'celularOculto'],
  setup: () => () => h('section', { id: 'hero' }),
})

const larguraOriginal = window.innerWidth
afterEach(() => {
  window.innerWidth = larguraOriginal
  falso.gatilhos = []
  if (falso.instagram) falso.instagram.value = null
})

const gatilho = (id: string) => {
  const g = falso.gatilhos.find((x) => (x.trigger.dataset.parada || x.trigger.id) === id)
  if (!g) throw new Error(`sem trigger para ${id}`)
  return g
}

test('descer até as provas e subir de novo devolve a parada ao hero e o celular do hero aparece', async () => {
  window.innerWidth = 1366
  const w = mount(HomeView, { attachTo: document.body, global: { stubs: { HeroMare: Hero } } })
  await vi.dynamicImportSettled()
  await flushPromises()
  await vi.dynamicImportSettled()
  await flushPromises()
  expect(falso.gatilhos.length).toBeGreaterThan(0)
  const hero = w.getComponent(Hero)

  gatilho('hero').onEnter!({ isActive: true }) // página aberta no topo
  await nextTick()
  expect(hero.props('celularOculto')).toBe(false)

  gatilho('hero').onLeave?.({ isActive: false })
  gatilho('provas').onEnter!({ isActive: true })
  await nextTick()
  expect(hero.props('celularOculto')).toBe(true)
  expect(w.get('.viajante').classes()).not.toContain('sem-tela')

  // Subindo: provas sai por cima e o hero volta a ser a seção ativa.
  gatilho('provas').onLeaveBack?.({ isActive: false })
  gatilho('hero').onEnterBack!({ isActive: true })
  await nextTick()
  expect(hero.props('celularOculto')).toBe(false)
  expect(w.get('.viajante').classes()).toContain('sem-tela')
  w.unmount()
})

test('perfil do Instagram sem nenhuma imagem de pé: a parada do Instagram vira fora, como sem dados', async () => {
  window.innerWidth = 1366
  const w = mount(HomeView, { attachTo: document.body, global: { stubs: { HeroMare: Hero } } })
  await vi.dynamicImportSettled()
  await flushPromises()
  await vi.dynamicImportSettled()
  await flushPromises()
  falso.instagram!.value = validarResposta(fixture)
  await nextTick()
  const celular = w.getComponent(CelularViajante)
  const ladoDe = () => (celular.props('ladoDe') as (s: string) => string)('instagram')
  expect(ladoDe()).not.toBe('fora')
  celular.vm.$emit('instagram-vazio')
  await nextTick()
  expect(ladoDe()).toBe('fora')
  w.unmount()
})
