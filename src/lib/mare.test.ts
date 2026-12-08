import { describe, expect, test } from 'vitest'
import { escalaCelular, estadoRolagem, modoHero, progressoMare } from './mare'

describe('progressoMare', () => {
  test('começa em 0 no topo', () => expect(progressoMare(0, 2300, 1000)).toBe(0))
  test('chega na metade em 30% do percurso', () =>
    expect(progressoMare(-390, 2300, 1000)).toBeCloseTo(0.5))
  test('para em 1 depois de 60% do percurso', () => expect(progressoMare(-5000, 2300, 1000)).toBe(1))
  test('percurso negativo devolve 0', () => expect(progressoMare(-10, 800, 1000)).toBe(0))
  test('antes da seção devolve 0', () => expect(progressoMare(300, 2300, 1000)).toBe(0))
})


describe('estadoRolagem', () => {
  test('cabeçalho sólido depois de 25% da tela', () =>
    expect(estadoRolagem(260, 1000)).toEqual({ cabecalhoSolido: true, barraVisivel: false }))
  test('barra visível depois de meia tela', () =>
    expect(estadoRolagem(510, 1000)).toEqual({ cabecalhoSolido: true, barraVisivel: true }))
  test('no topo nada muda', () =>
    expect(estadoRolagem(0, 1000)).toEqual({ cabecalhoSolido: false, barraVisivel: false }))
})

describe('modoHero', () => {
  test('desktop a partir de 1024px de largura', () => {
    expect(modoHero(1280, 800)).toBe('desktop')
    expect(modoHero(1100, 500)).toBe('desktop')
  })
  test('entre 900 e 1023px usa o layout de retrato (pílulas em cima)', () => expect(modoHero(1000, 800)).toBe('retrato'))
  test('celular deitado com tela baixa', () => {
    expect(modoHero(844, 390)).toBe('deitado')
    expect(modoHero(568, 320)).toBe('deitado')
  })
  test('celular em pé', () => expect(modoHero(390, 844)).toBe('retrato'))
})

describe('escalaCelular', () => {
  const desktop = { alturaCelular: 591, larguraCelular: 280 }
  test('desktop normal mantém o tamanho do protótipo', () =>
    expect(escalaCelular('desktop', { ...desktop, alturaJanela: 800, alturaLivre: 696 }) * 280).toBeCloseTo(220.9, 0))
  test('desktop baixo não fica abaixo de 150px', () =>
    expect(escalaCelular('desktop', { ...desktop, alturaJanela: 600, alturaLivre: 500 }) * 280).toBeCloseTo(150, 0))
  test('desktop muito baixo respeita a altura disponível', () =>
    expect(escalaCelular('desktop', { ...desktop, alturaJanela: 500, alturaLivre: 300 }) * 280).toBeCloseTo(142.1, 0))
  test('deitado escala pela altura livre, até 0,62', () => {
    const cel = { alturaCelular: 422, larguraCelular: 200, alturaJanela: 320 }
    expect(escalaCelular('deitado', { ...cel, alturaLivre: 170 })).toBeCloseTo(0.403, 2)
    expect(escalaCelular('deitado', { ...cel, alturaLivre: 400 })).toBe(0.62)
  })
  test('retrato com piso de 0,4', () => {
    const cel = { alturaCelular: 548, larguraCelular: 260, alturaJanela: 844 }
    expect(escalaCelular('retrato', { ...cel, alturaLivre: 100 })).toBe(0.4)
    expect(escalaCelular('retrato', { ...cel, alturaLivre: 1000 })).toBe(1)
  })
})

test('escalaCelular sem medida (elemento ainda sem layout) devolve 1', () => {
  expect(escalaCelular('desktop', { alturaJanela: 800, alturaLivre: -80, alturaCelular: 0, larguraCelular: 0 })).toBe(1)
})
