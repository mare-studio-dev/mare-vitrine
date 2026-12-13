import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { expect, test, vi } from 'vitest'
import HomeView from './HomeView.vue'
import { config } from '../config'

vi.mock('vue-router', () => ({ useRoute: () => ({ name: 'home', params: {} }) }))

const Hero = defineComponent({
  name: 'HeroMare',
  props: ['ativo', 'ocupado'],
  emits: ['escolher', 'ocupado'],
  setup: () => () => h('section', { id: 'hero' }),
})

// Cada seção filha vira uma <section> com o id real, para testar a ordem sem montar tudo.
const secao = (nome: string, id: string) =>
  defineComponent({ name: nome, setup: () => () => h('section', { id }) })

function montar() {
  return mount(HomeView, {
    global: {
      stubs: {
        HeroMare: Hero,
        FaixaProvas: secao('FaixaProvas', 'provas'),
        SecaoCanais: secao('SecaoCanais', 'precos'),
        SecaoNoAr: secao('SecaoNoAr', 'no-ar'),
        DemoPainel: secao('DemoPainel', 'painel'),
        PassosComoFunciona: secao('PassosComoFunciona', 'passos'),
        SecaoQuemFaz: secao('SecaoQuemFaz', 'quem'),
        SecaoInstagram: secao('SecaoInstagram', 'instagram'),
        PerguntasFrequentes: secao('PerguntasFrequentes', 'perguntas'),
        ChamadaFinal: secao('ChamadaFinal', 'contato'),
      },
    },
  })
}

test('ordem das seções da home', () => {
  const ids = montar()
    .findAll('section')
    .map((s) => s.attributes('id'))
  expect(ids).toEqual(['hero', 'provas', 'precos', 'no-ar', 'painel', 'passos', 'quem', 'instagram', 'perguntas', 'contato'])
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

test('o botão "Ver modelos" do hero aponta para a seção No ar', () => {
  expect(config.hero.botaoModelos.destino).toBe('#no-ar')
})
