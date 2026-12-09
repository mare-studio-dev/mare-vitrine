import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { config } from '../config'
import router from '../router'
import ModelosView from './ModelosView.vue'

test('filtro por segmento mostra só os cards escolhidos', async () => {
  const w = mount(ModelosView, { global: { plugins: [router] } })
  expect(w.findAll('.mc')).toHaveLength(config.segmentos.length)
  await w.findAll('.pill').find((b) => b.text() === 'Pousada')!.trigger('click')
  expect(w.findAll('.mc')).toHaveLength(1)
  expect(w.get('.mc').text()).toContain('Pousada Lume do Mar')
  await w.findAll('.pill')[0].trigger('click')
  expect(w.findAll('.mc')).toHaveLength(config.segmentos.length)
})

test('cada card leva à página do segmento', () => {
  const w = mount(ModelosView, { global: { plugins: [router] } })
  const hrefs = w.findAll('.mc a').map((a) => a.attributes('href'))
  for (const s of config.segmentos) expect(hrefs).toContain(`/modelos/${s.slug}`)
})

test('ao filtrar, o leitor de tela ouve só quantos modelos aparecem', async () => {
  const w = mount(ModelosView, { global: { plugins: [router] } })
  expect(w.get('.grade').attributes('aria-live')).toBeUndefined()
  const status = w.get('[role="status"]')
  await w.findAll('.pill').find((b) => b.text() === 'Pousada')!.trigger('click')
  expect(status.text()).toBe('1 modelo')
  await w.findAll('.pill')[0].trigger('click')
  expect(status.text()).toBe(`${config.segmentos.length} modelos`)
})
