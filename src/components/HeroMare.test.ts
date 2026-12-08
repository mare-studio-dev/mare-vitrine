import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { config } from '../config'
import router from '../router'
import HeroMare from './HeroMare.vue'

function montar() {
  return mount(HeroMare, {
    props: {
      hero: config.hero,
      seletor: config.seletor,
      segmentos: config.segmentos,
      ativo: 'confeitaria',
      modelo: config.segmentos[0].modeloExemplo,
      ocupado: false,
      linkWhatsApp: '#',
      rotuloExemplo: 'Modelo de exemplo',
      reduzirMovimento: false,
    },
    global: { plugins: [router] },
  })
}

test('aplica o progresso direto nos elementos que se movem', () => {
  const w = montar()
  ;(w.vm as unknown as { aplicar: (p: number) => void }).aplicar(1)
  expect((w.get('.celular').element as HTMLElement).style.transform).toContain('translateY(0%)')
  expect((w.get('.seletor').element as HTMLElement).style.opacity).toBe('1')
  expect((w.get('.texto').element as HTMLElement).style.opacity).toBe('0')
  expect((w.get('.cortina.cima').element as HTMLElement).style.transform).toBe('translateY(0%)')
})

test('não usa variável CSS herdada para o progresso', () => {
  // Uma variável no <section> força o recálculo de estilo de todo o hero a cada quadro.
  const w = montar()
  ;(w.vm as unknown as { aplicar: (p: number) => void }).aplicar(0.5)
  expect(w.get('#hero').attributes('style') ?? '').not.toContain('--p')
})

test('botões do título não recebem clique depois que somem', () => {
  // Achado da revisão: com p=1 o link do WhatsApp invisível ainda era clicável.
  const w = montar()
  const vm = w.vm as unknown as { aplicar: (p: number) => void }
  const texto = w.get('.texto').element as HTMLElement
  vm.aplicar(1)
  expect(texto.style.pointerEvents).toBe('none')
  vm.aplicar(0)
  expect(texto.style.pointerEvents).toBe('')
})
