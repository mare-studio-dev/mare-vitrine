import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { config } from '../config'
import DemoPainel from './DemoPainel.vue'

const montar = () => mount(DemoPainel, { props: { painel: config.painelDemo } })

test('editar o preço no painel atualiza o site', async () => {
  const w = montar()
  await w.findAll('input')[0].setValue('1500')
  expect(w.get('.site').text()).toContain('R$ 1.500')
})

test('preço negativo ou vazio aparece como R$ 0', async () => {
  const w = montar()
  await w.findAll('input')[1].setValue('-5')
  expect(w.findAll('.site .it')[1].text()).toContain('R$ 0')
  await w.findAll('input')[1].setValue('')
  expect(w.findAll('.site .it')[1].text()).toContain('R$ 0')
})

test('cada campo tem rótulo', () => {
  const w = montar()
  for (const input of w.findAll('input')) {
    expect(w.find(`label[for="${input.attributes('id')}"]`).exists()).toBe(true)
  }
})

test('o campo mantém o que a pessoa digitou', async () => {
  const w = montar()
  const campo = w.findAll('input')[0]
  await campo.setValue('953')
  expect((campo.element as HTMLInputElement).value).toBe('953')
})

test('semSite esconde a camada do site (o celular viajante faz esse papel)', () => {
  const w = mount(DemoPainel, { props: { painel: config.painelDemo, semSite: true } })
  expect(w.find('.site').exists()).toBe(false)
  expect(w.find('.adm').exists()).toBe(true)
})

test('editar um preço emite os itens com o preço lido', async () => {
  const w = montar()
  await w.findAll('input')[0].setValue('1500')
  const ultimo = w.emitted('itens')!.at(-1)![0] as [string, number][]
  expect(ultimo[0]).toEqual([config.painelDemo.itens[0][0], 1500])
  expect(ultimo[1]).toEqual(config.painelDemo.itens[1])
})
