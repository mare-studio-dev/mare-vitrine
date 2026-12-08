import { describe, expect, test } from 'vitest'
import { estadoRolagem, progressoMare, respiroLateral } from './mare'

describe('progressoMare', () => {
  test('começa em 0 no topo', () => expect(progressoMare(0, 2300, 1000)).toBe(0))
  test('chega na metade em 30% do percurso', () =>
    expect(progressoMare(-390, 2300, 1000)).toBeCloseTo(0.5))
  test('para em 1 depois de 60% do percurso', () => expect(progressoMare(-5000, 2300, 1000)).toBe(1))
  test('percurso negativo devolve 0', () => expect(progressoMare(-10, 800, 1000)).toBe(0))
  test('antes da seção devolve 0', () => expect(progressoMare(300, 2300, 1000)).toBe(0))
})

describe('respiroLateral', () => {
  test('5% abaixo de 600px', () => expect(respiroLateral(599)).toBe('5%'))
  test('18% a partir de 600px', () => expect(respiroLateral(600)).toBe('18%'))
})

describe('estadoRolagem', () => {
  test('cabeçalho sólido depois de 25% da tela', () =>
    expect(estadoRolagem(260, 1000)).toEqual({ cabecalhoSolido: true, barraVisivel: false }))
  test('barra visível depois de meia tela', () =>
    expect(estadoRolagem(510, 1000)).toEqual({ cabecalhoSolido: true, barraVisivel: true }))
  test('no topo nada muda', () =>
    expect(estadoRolagem(0, 1000)).toEqual({ cabecalhoSolido: false, barraVisivel: false }))
})
