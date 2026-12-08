import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { config } from '../config'
import CelularModelo from './CelularModelo.vue'

const [confeitaria, pousada, estetica] = config.segmentos.map((s) => s.modeloExemplo)

function montar(reduzirMovimento = false) {
  return mount(CelularModelo, {
    props: { modelo: confeitaria, rotuloExemplo: 'Modelo de exemplo', reduzirMovimento },
  })
}

describe('CelularModelo', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  test('troca com a maré', async () => {
    const w = montar()
    await w.setProps({ modelo: pousada })
    expect(w.get('.tide').classes()).toContain('cover')
    expect(w.emitted('ocupado')?.[0]).toEqual([true])

    await vi.advanceTimersByTimeAsync(679)
    expect(w.text()).toContain('Brisa Doce')

    await vi.advanceTimersByTimeAsync(1)
    expect(w.text()).toContain('Pousada Lume do Mar')
    expect(w.get('.tide').classes()).not.toContain('cover')

    await vi.advanceTimersByTimeAsync(650)
    expect(w.emitted('ocupado')?.at(-1)).toEqual([false])
  })

  test('ignora troca enquanto ocupado', async () => {
    const w = montar()
    await w.setProps({ modelo: pousada })
    await vi.advanceTimersByTimeAsync(300)
    await w.setProps({ modelo: estetica })
    await vi.advanceTimersByTimeAsync(2000)
    expect(w.text()).toContain('Pousada Lume do Mar')
    expect(w.text()).not.toContain('Clínica Aurora')
    expect(w.emitted('ocupado')?.filter(([v]) => v === true)).toHaveLength(1)
  })

  test('troca instantânea com reduced motion', async () => {
    const w = montar(true)
    await w.setProps({ modelo: pousada })
    expect(w.text()).toContain('Pousada Lume do Mar')
    expect(w.get('.tide').classes()).not.toContain('cover')
    expect(w.emitted('ocupado')).toBeUndefined()
  })

  test('a água fica dentro da tela', () => {
    const w = montar()
    expect(w.find('.scr .tide').exists()).toBe(true)
  })

  test('anuncia o modelo de exemplo para leitores de tela', () => {
    const w = montar()
    expect(w.get('.scr').attributes('aria-live')).toBe('polite')
    expect(w.text()).toContain('Modelo de exemplo')
  })
})
