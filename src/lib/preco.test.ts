import { expect, test } from 'vitest'
import { formatarPreco, lerPreco } from './preco'

test('formata em reais com separador de milhar', () => {
  expect(formatarPreco(95)).toBe('R$ 95')
  expect(formatarPreco(1500)).toBe('R$ 1.500')
})

test('valor vazio, inválido ou negativo vira 0', () => {
  expect(lerPreco('')).toBe(0)
  expect(lerPreco('abc')).toBe(0)
  expect(lerPreco('-5')).toBe(0)
  expect(lerPreco('120')).toBe(120)
})
