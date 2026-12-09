import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { config } from '../config'
import SeletorSegmento from './SeletorSegmento.vue'

const props = { segmentos: config.segmentos, ativo: 'confeitaria', rotulo: 'Escolher o modelo', bloqueado: false }

test('um botão por segmento, só o ativo pressionado', () => {
  const w = mount(SeletorSegmento, { props })
  const botoes = w.findAll('button')
  expect(botoes).toHaveLength(config.segmentos.length)
  expect(botoes.map((b) => b.attributes('aria-pressed'))).toEqual(config.segmentos.map((_, i) => (i === 0 ? 'true' : 'false')))
  expect(botoes[3].text()).toBe('Salão e barbearia')
})

test('clique emite o slug', async () => {
  const w = mount(SeletorSegmento, { props })
  await w.findAll('button')[1].trigger('click')
  expect(w.emitted('escolher')).toEqual([['pousada']])
})

test('bloqueado não emite', async () => {
  const w = mount(SeletorSegmento, { props: { ...props, bloqueado: true } })
  await w.findAll('button')[1].trigger('click')
  expect(w.emitted('escolher')).toBeUndefined()
})

test('grupo com rótulo acessível', () => {
  const w = mount(SeletorSegmento, { props })
  const grupo = w.get('[role="group"]')
  expect(grupo.attributes('aria-label')).toBe('Escolher o modelo')
})

test('classe de tema não colide com classes do hero (.foto)', () => {
  // A raiz do seletor herda o escopo do HeroMare; uma classe "foto" puxava o CSS da foto do hero.
  const w = mount(SeletorSegmento, { props })
  expect(w.get('.pills').classes()).not.toContain('foto')
  expect(w.get('.pills').classes()).toContain('tema-foto')
})
