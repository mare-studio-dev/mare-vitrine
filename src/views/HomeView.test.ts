import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { expect, test, vi } from 'vitest'
import HomeView from './HomeView.vue'

vi.mock('vue-router', () => ({ useRoute: () => ({ name: 'home', params: {} }) }))

const Hero = defineComponent({
  name: 'HeroMare',
  props: ['ativo', 'ocupado'],
  emits: ['escolher', 'ocupado'],
  setup: () => () => h('div'),
})
const Carrossel = defineComponent({ name: 'CarrosselModelos', emits: ['ver-no-celular'], setup: () => () => h('div') })

function montar() {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
  return mount(HomeView, {
    global: {
      stubs: {
        HeroMare: Hero,
        CarrosselModelos: Carrossel,
        FaixaProvas: true,
        ListaPlanos: true,
        DemoPainel: true,
        PassosComoFunciona: true,
        SecaoQuemFaz: true,
        PerguntasFrequentes: true,
        ChamadaFinal: true,
      },
    },
  })
}

test('"Ver no celular grande" durante uma troca aplica o modelo quando a troca termina', async () => {
  const w = montar()
  const hero = w.getComponent(Hero)
  hero.vm.$emit('escolher', 'pousada')
  hero.vm.$emit('ocupado', true)
  await w.vm.$nextTick()
  w.getComponent(Carrossel).vm.$emit('ver-no-celular', 'estetica')
  await w.vm.$nextTick()
  expect(hero.props('ativo')).toBe('pousada')
  hero.vm.$emit('ocupado', false)
  await w.vm.$nextTick()
  expect(hero.props('ativo')).toBe('estetica')
})

test('cliques nas pílulas durante a troca continuam ignorados', async () => {
  const w = montar()
  const hero = w.getComponent(Hero)
  hero.vm.$emit('escolher', 'pousada')
  hero.vm.$emit('ocupado', true)
  hero.vm.$emit('escolher', 'estetica')
  hero.vm.$emit('ocupado', false)
  await w.vm.$nextTick()
  expect(hero.props('ativo')).toBe('pousada')
})
