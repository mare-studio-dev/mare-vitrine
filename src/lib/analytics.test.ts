import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { iniciarAnalytics, pararAnalytics } from './analytics'
import { _limparOrigem, capturarOrigem } from './whatsapp'

beforeEach(() => {
  _limparOrigem()
  document.body.innerHTML = `
    <a id="wa" href="https://wa.me/5547999518848?text=Oi" data-origem="hero">Chamar</a>
    <a id="outro" href="/modelos">Modelos</a>`
})
afterEach(() => pararAnalytics())

test('clique num botão de WhatsApp envia a posição e a origem da visita', () => {
  capturarOrigem('https://x.test/?ref=insta&utm_campaign=dez')
  const enviar = vi.fn()
  iniciarAnalytics(enviar)
  document.getElementById('wa')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  expect(enviar).toHaveBeenCalledWith('clique_whatsapp', { posicao: 'hero', ref: 'insta', utmCampaign: 'dez' })
})

test('links sem data-origem não geram evento', () => {
  const enviar = vi.fn()
  iniciarAnalytics(enviar)
  document.getElementById('outro')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  expect(enviar).not.toHaveBeenCalled()
})

test('sem ferramenta configurada não quebra o clique', () => {
  iniciarAnalytics()
  expect(() => document.getElementById('wa')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))).not.toThrow()
})
