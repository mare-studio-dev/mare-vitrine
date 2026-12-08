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
  expect(w.text()).toContain('Pousada Lume do Mar')
  expect(w.get('.aviso').text()).toBe('Modelo de exemplo')
})

test('nível do título segue a página (h3 na home, h2 em /modelos)', () => {
  const home = mount(CardModelo, { props: { segmento, ...textos } })
  expect(home.find('h3').text()).toBe('Pousada Lume do Mar')
  const lista = mount(CardModelo, { props: { segmento, ...textos, nivelTitulo: 2 } })
  expect(lista.find('h2').text()).toBe('Pousada Lume do Mar')
  expect(lista.find('h3').exists()).toBe(false)
})

test('foto do card oferece versões menores (srcset) quando o config tem', () => {
  const img = mount(CardModelo, { props: { segmento, ...textos } }).get('.foto > img')
  expect(img.attributes('srcset')).toBe(segmento.modeloExemplo.foto.srcset)
  expect(img.attributes('srcset')).toContain('600w')
  expect(img.attributes('sizes')).toBeTruthy()
})
