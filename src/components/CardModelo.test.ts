import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { config } from '../config'
import CardModelo from './CardModelo.vue'

const segmento = config.segmentos[1]
const textos = { rotuloExemplo: 'Modelo de exemplo', verNoCelular: 'Ver no celular grande' }

test('botão emite ver-no-celular com o slug', async () => {
  const w = mount(CardModelo, { props: { segmento, ...textos } })
  await w.get('button.lnk').trigger('click')
  expect(w.emitted('ver-no-celular')).toEqual([['pousada']])
})

test('mostra segmento, negócio fictício e o aviso de modelo de exemplo', () => {
  const w = mount(CardModelo, { props: { segmento, ...textos } })
  expect(w.text()).toContain('Pousada')
  expect(w.text()).toContain('Pousada Maresia')
  expect(w.get('.aviso').text()).toBe('Modelo de exemplo')
})
