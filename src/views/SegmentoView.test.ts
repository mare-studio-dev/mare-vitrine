import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { config } from '../config'
import router from '../router'
import SegmentoView from './SegmentoView.vue'

const pousada = config.segmentos.find((s) => s.slug === 'pousada')!

test('mostra título, os 3 itens do que resolve e o plano sugerido', () => {
  const w = mount(SegmentoView, { props: { segmento: 'pousada' }, global: { plugins: [router] } })
  expect(w.get('h1').text()).toBe(pousada.paginaSegmento.titulo)
  expect(w.findAll('.resolve li')).toHaveLength(3)
  expect(w.text()).toContain(pousada.paginaSegmento.planoSugerido)
  expect(w.text()).toContain('Pousada Lume do Mar')
  expect(w.text()).toContain(config.interface.modeloExemplo)
})
