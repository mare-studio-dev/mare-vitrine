import { describe, expect, test } from 'vitest'
import { config } from './config'

describe('config da vitrine', () => {
  test('segmentos na ordem e com slugs certos', () => {
    expect(config.segmentos.map((s) => s.slug)).toEqual([
      'confeitaria',
      'pousada',
      'estetica',
      'salao-barbearia',
      'padaria',
    ])
  })

  test('slugs únicos e em formato de URL', () => {
    const slugs = config.segmentos.map((s) => s.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9-]+$/)
  })

  test('cada segmento tem 3 itens em resolve e mensagem própria', () => {
    for (const s of config.segmentos) {
      expect(s.paginaSegmento.resolve).toHaveLength(3)
      expect(s.paginaSegmento.mensagemWhatsApp.startsWith('Oi! Vi os modelos para ')).toBe(true)
    }
  })

  test('número do WhatsApp', () => {
    expect(config.whatsapp.numero).toBe('5547999518848')
  })

  test('nomes proibidos', () => {
    const tudo = JSON.stringify(config)
    for (const nome of ['MetFlix', 'Artelie', 'Brookiê']) expect(tudo).not.toContain(nome)
  })

  test('componentes não importam o config', () => {
    const arquivos = import.meta.glob('./components/**/*.vue', {
      query: '?raw',
      import: 'default',
      eager: true,
    }) as Record<string, string>
    for (const [caminho, fonte] of Object.entries(arquivos)) {
      expect(fonte, caminho).not.toMatch(/from\s+['"][./]*config['"]/)
    }
  })

  test('o link de sistemas no ar da faixa de provas aponta para a seção No ar', () => {
    expect(config.provas.link.destino).toBe('#no-ar')
  })
})
