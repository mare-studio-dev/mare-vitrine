import { expect, test } from 'vitest'
import { PARADAS, telaEfetiva, usarViajante } from './viajante'

test('PARADAS cobre todas as seções da home, na ordem', () => {
  expect(PARADAS.map((p) => p.secao)).toEqual([
    'provas',
    'precos',
    'no-ar',
    'painel',
    'passos',
    'quem',
    'instagram',
    'perguntas',
    'contato',
  ])
})

test('PARADAS segue o roteiro de lados e telas', () => {
  const por = Object.fromEntries(PARADAS.map((p) => [p.secao, p]))
  expect(por.quem).toMatchObject({ lado: 'fora', tela: null })
  expect(por.perguntas).toMatchObject({ lado: 'fora', tela: null })
  expect(por.precos).toMatchObject({ lado: 'direita', tela: { tipo: 'plano', indice: 0 } })
  expect(por.painel).toMatchObject({ lado: 'esquerda', tela: { tipo: 'painel' } })
  expect(por.passos.tela).toEqual({ tipo: 'conversa', passo: 0 })
  expect(por.contato.tela).toEqual({ tipo: 'conversa', passo: -1 })
  expect(por.instagram).toMatchObject({ lado: 'direita', tela: { tipo: 'instagram' } })
})

test('usarViajante só liga a partir de 1024px e sem reduzir movimento', () => {
  expect(usarViajante(1024, false)).toBe(true)
  expect(usarViajante(1023, false)).toBe(false)
  expect(usarViajante(1440, true)).toBe(false)
})

test('telaEfetiva: o hover vence a parada', () => {
  const parada = PARADAS.find((p) => p.secao === 'precos')!
  const forcada = { tipo: 'plano', indice: 2 } as const
  expect(telaEfetiva(parada, forcada, true)).toEqual({ tela: forcada, lado: 'direita' })
  expect(telaEfetiva(parada, null, true)).toEqual({ tela: parada.tela, lado: 'direita' })
})

test('telaEfetiva: instagram sem dados vira lado fora', () => {
  const parada = PARADAS.find((p) => p.secao === 'instagram')!
  expect(telaEfetiva(parada, null, false).lado).toBe('fora')
  expect(telaEfetiva(parada, null, true).lado).toBe('direita')
})
