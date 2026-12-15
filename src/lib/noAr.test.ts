import { expect, test } from 'vitest'
import { config } from '../config'
import { listaNoAr, slugificar } from './noAr'

test('ordem: Ramon, Pires, Fluxo, HackIFC, depois os modelos', () => {
  expect(listaNoAr(config).map((t) => t.nome).slice(0, 4)).toEqual([
    'Ramon Autopeças',
    'Panificadora Pires',
    'Fluxo',
    'HackIFC',
  ])
  expect(
    listaNoAr(config)
      .filter((t) => t.tipo === 'modelo')
      .map((t) => t.slug),
  ).toEqual(config.segmentos.map((s) => s.slug))
})

test('só o Ramon é cliente', () => {
  expect(
    listaNoAr(config)
      .filter((t) => t.tipo === 'cliente')
      .map((t) => t.nome),
  ).toEqual(['Ramon Autopeças'])
})

test('modelo usa o nome do negócio fictício e o nome do segmento', () => {
  const brisa = listaNoAr(config).find((t) => t.slug === 'confeitaria')!
  expect(brisa.nome).toBe('Brisa Doce')
  expect(brisa.segmento).toBe('Confeitaria')
  expect(brisa.tela).toEqual({ tipo: 'modelo', slug: 'confeitaria' })
})

test('casos e projetos trazem caso ou projeto e tela de imagem', () => {
  const [ramon, , fluxo] = listaNoAr(config)
  expect(ramon.caso?.nome).toBe('Ramon Autopeças')
  expect(ramon.tela).toMatchObject({ tipo: 'imagem', fundo: '#0a0a0a' })
  expect(fluxo.projeto?.nome).toBe('Fluxo')
  expect(fluxo.tipo).toBe('projeto')
})

test('nunca cita MetFlix nem Artelie', () => {
  expect(JSON.stringify(listaNoAr(config))).not.toMatch(/metflix|artelie/i)
})

test('slugs únicos', () => {
  const s = listaNoAr(config).map((t) => t.slug)
  expect(new Set(s).size).toBe(s.length)
})

test('slugificar tira acentos e usa hífen', () => {
  expect(slugificar('Ramon Autopeças')).toBe('ramon-autopecas')
  expect(slugificar('  Salão e barbearia ')).toBe('salao-e-barbearia')
})

test('cliente ou projeto vem do campo tipo, não da legenda', () => {
  const [ramon, pires] = config.casos
  const trocados = listaNoAr({
    ...config,
    casos: [
      { ...ramon, tipo: 'projeto', legenda: 'Cliente. No ar em ' },
      { ...pires, tipo: 'cliente', legenda: 'Projeto Integrador.' },
    ],
  })
  expect(trocados[0].tipo).toBe('projeto')
  expect(trocados[1].tipo).toBe('cliente')
})

test('config marca o tipo de cada caso e projeto', () => {
  expect(config.casos.map((c) => [c.nome, c.tipo])).toEqual([
    ['Ramon Autopeças', 'cliente'],
    ['Panificadora Pires', 'projeto'],
  ])
  expect(config.projetos.map((p) => [p.nome, p.tipo])).toEqual([
    ['Fluxo', 'projeto'],
    ['HackIFC', 'projeto'],
  ])
})
