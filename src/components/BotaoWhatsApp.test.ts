import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import BotaoWhatsApp from './BotaoWhatsApp.vue'

test('renderiza o link do WhatsApp com ícone decorativo', () => {
  const href = 'https://wa.me/5547999518848?text=Oi'
  const w = mount(BotaoWhatsApp, { props: { texto: 'Chamar no WhatsApp', href, posicao: 'hero' } })
  const a = w.get('a')
  expect(a.attributes('href')).toBe(href)
  expect(a.attributes('target')).toBe('_blank')
  expect(a.attributes('rel')).toContain('noopener')
  expect(a.attributes('data-origem')).toBe('hero')
  expect(a.classes()).toContain('btn-wa')
  expect(w.get('svg').attributes('aria-hidden')).toBe('true')
  expect(a.text()).toBe('Chamar no WhatsApp')
})

test('variante compacta', () => {
  const w = mount(BotaoWhatsApp, { props: { texto: 'WhatsApp', href: '#', variante: 'compacto' } })
  expect(w.get('a').classes()).toEqual(expect.arrayContaining(['btn', 'btn-wa', 'btn-compacto']))
})
