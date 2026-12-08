import { beforeEach, describe, expect, test } from 'vitest'
import { config } from '../config'
import { _limparOrigem, capturarOrigem, linkWhatsApp, origemAtual } from './whatsapp'

const numero = '5547999518848'
const textoDe = (link: string) => decodeURIComponent(link.split('?text=')[1])

describe('linkWhatsApp', () => {
  beforeEach(() => _limparOrigem())

  test('monta o link com a mensagem padrão', () => {
    const msg = config.whatsapp.mensagemPadrao
    expect(linkWhatsApp(numero, msg)).toBe(
      'https://wa.me/5547999518848?text=' + encodeURIComponent(msg),
    )
  })

  test('codifica acentos e pontuação', () => {
    const msg = 'Oi! Açúcar & café? #1\nok 🎂'
    const link = linkWhatsApp(numero, msg)
    const text = link.split('?text=')[1]
    expect(text).not.toMatch(/[ &#\n]/)
    expect(textoDe(link)).toBe(msg)
  })

  test('usa a mensagem do segmento', () => {
    const msg = config.segmentos[0].paginaSegmento.mensagemWhatsApp
    expect(textoDe(linkWhatsApp(numero, msg))).toBe(msg)
  })

  test('captura a origem sem mexer na mensagem', () => {
    capturarOrigem('https://x.test/?ref=insta&utm_source=wa&utm_campaign=dez')
    expect(origemAtual()).toEqual({ ref: 'insta', utmSource: 'wa', utmCampaign: 'dez' })
    const link = linkWhatsApp(numero, config.whatsapp.mensagemPadrao)
    for (const trecho of ['insta', 'utm', 'ref']) expect(link).not.toContain(trecho)
  })

  test('captura só a primeira entrada', () => {
    capturarOrigem('https://x.test/?ref=insta')
    capturarOrigem('https://x.test/?ref=outro&utm_source=google')
    expect(origemAtual()).toEqual({ ref: 'insta' })
  })

  test('URL sem parâmetros deixa a origem vazia', () => {
    capturarOrigem('https://x.test/')
    expect(origemAtual()).toEqual({})
  })
})
