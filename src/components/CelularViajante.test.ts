import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { nextTick } from 'vue'
import { config } from '../config'
import fixture from '../lib/__fixtures__/instagram.json'
import { validarResposta, type RespostaInstagram } from '../lib/instagram'
import { listaNoAr } from '../lib/noAr'
import type { TelaViajante } from '../lib/viajante'
import CelularViajante from './CelularViajante.vue'
import TelaPerfilInstagram from './telas/TelaPerfilInstagram.vue'

// O GSAP não roda no jsdom: o composable vira um espião que guarda as opções recebidas.
const espiao = vi.hoisted(() => ({
  opcoes: null as null | { aoParar: (secao: string) => void; camada: { value: HTMLElement | null } },
  passar: null as null | ReturnType<typeof import('vitest').vi.fn>,
}))
vi.mock('../composables/useViajante', async () => {
  const { ref } = await import('vue')
  const { vi: v } = await import('vitest')
  return {
    useViajante: (opcoes: typeof espiao.opcoes) => {
      espiao.opcoes = opcoes
      espiao.passar = v.fn()
      return { pronto: ref(false), mover: v.fn(), passar: espiao.passar, atualizar: v.fn() }
    },
  }
})

afterEach(() => vi.useRealTimers())

const caixaHero = { left: 900, top: 50, width: 100, height: 200 } as DOMRect

const dados = validarResposta(fixture) as RespostaInstagram
const trabalhos = listaNoAr(config)

function montar(tela: TelaViajante | null, extra: { instagram?: RespostaInstagram | null; reduzirMovimento?: boolean } = {}) {
  return mount(CelularViajante, {
    props: {
      tela,
      segmento: config.segmentos[0],
      segmentos: config.segmentos,
      trabalhos,
      painel: config.painelDemo,
      itensPainel: config.painelDemo.itens,
      instagram: extra.instagram ?? null,
      textos: config.viajante,
      textosInstagram: config.instagram,
      rotuloExemplo: config.interface.modeloExemplo,
      reduzirMovimento: extra.reduzirMovimento ?? true,
      secoes: () => [],
      ladoDe: () => 'direita' as const,
      retanguloHero: () => caixaHero,
    },
  })
}

test('tela plano 2 mostra o mini painel', () => {
  const w = montar({ tipo: 'plano', indice: 2 })
  expect(w.findAll('.item')).toHaveLength(config.painelDemo.itens.length)
  expect(w.text()).toContain(config.painelDemo.tituloPainel)
})

test('tela instagram: sem inert (o mouse clica nos posts e rola a grade), mas aria-hidden e links fora do Tab', () => {
  const w = montar({ tipo: 'instagram' }, { instagram: dados })
  const raiz = w.get('.viajante')
  expect(raiz.attributes('aria-hidden')).toBe('true')
  expect(raiz.attributes('inert')).toBeUndefined()
  expect(raiz.classes()).toContain('com-links')
  const links = w.findAll('a')
  expect(links.map((a) => a.attributes('href'))).toContain(dados.posts[1].link)
  // Teclado e leitor de tela usam a lista so-leitor da SecaoInstagram.
  for (const a of links) expect(a.attributes('tabindex')).toBe('-1')
})

test('saindo do Instagram a raiz volta a ser inert', async () => {
  const w = montar({ tipo: 'instagram' }, { instagram: dados })
  await w.setProps({ tela: { tipo: 'plano', indice: 0 } })
  expect(w.get('.viajante').attributes('inert')).toBeDefined()
})

test('fora do Instagram a raiz fica aria-hidden e inert (o campo de preço não recebe foco)', () => {
  const w = montar({ tipo: 'plano', indice: 2 })
  const raiz = w.get('.viajante')
  expect(raiz.attributes('aria-hidden')).toBe('true')
  expect(raiz.attributes('inert')).toBeDefined()
  expect(w.find('input').exists()).toBe(true)
})

test('tela null fica invisível (opacity 0 via classe) e inerte', () => {
  const w = montar(null)
  expect(w.get('.viajante').classes()).toContain('sem-tela')
  expect(w.get('.viajante').attributes('aria-hidden')).toBe('true')
})

test('tela painel mostra o site da demo com os preços que vêm do painel', async () => {
  const w = montar({ tipo: 'painel' })
  expect(w.text()).toContain(config.painelDemo.tituloSite)
  await w.setProps({ itensPainel: [['Bolo de morango (1 kg)', 1500], ['Torta holandesa', 82], ['Brigadeiro (cento)', 160]] })
  expect(w.text()).toContain('R$ 1.500')
})

test('tela trabalho mostra o print do trabalho; modelo mostra o site do segmento', () => {
  const caso = trabalhos.find((t) => t.tela.tipo === 'imagem')!
  const w = montar({ tipo: 'trabalho', slug: caso.slug })
  expect(w.get('.tela-trabalho img').attributes('src')).toBe(caso.miniatura.src)
  const modelo = trabalhos.find((t) => t.tipo === 'modelo')!
  const w2 = montar({ tipo: 'trabalho', slug: modelo.slug })
  expect(w2.text()).toContain(modelo.nome)
})

test('tela conversa e tela modelo', () => {
  expect(montar({ tipo: 'conversa', passo: -1 }).text()).toContain(config.viajante.conversa.previa.texto)
  const pousada = config.segmentos[1]
  expect(montar({ tipo: 'modelo', slug: pousada.slug }).text()).toContain(pousada.modeloExemplo.nomeNegocio)
})

test('com movimento, a água cobre a tela antes de trocar o conteúdo', async () => {
  vi.useFakeTimers()
  const w = montar({ tipo: 'conversa', passo: 0 }, { reduzirMovimento: false })
  await w.setProps({ tela: { tipo: 'plano', indice: 3 } })
  expect(w.get('.tide').classes()).toContain('cover')
  expect(w.find('.horario').exists()).toBe(false)
  vi.runAllTimers()
  await nextTick()
  expect(w.find('.horario').exists()).toBe(true)
  expect(w.get('.tide').classes()).not.toContain('cover')
})

test('a camada do useViajante é a raiz; a passagem só acontece descendo do hero para as provas', () => {
  const w = montar({ tipo: 'modelo', slug: 'confeitaria' })
  expect(espiao.opcoes!.camada.value).toBe(w.get('.viajante').element)
  espiao.opcoes!.aoParar('precos')
  espiao.opcoes!.aoParar('provas') // subindo de precos: sem passagem
  expect(espiao.passar).not.toHaveBeenCalled()
  espiao.opcoes!.aoParar('hero')
  espiao.opcoes!.aoParar('provas')
  expect(espiao.passar).toHaveBeenCalledWith(caixaHero, 'direita')
  expect(w.emitted('parar')!.map(([s]) => s)).toEqual(['precos', 'provas', 'hero', 'provas'])
})

test('voltar para a mesma tela que está à mostra troca direto, sem a água cobrir', async () => {
  vi.useFakeTimers()
  const w = montar({ tipo: 'modelo', slug: 'confeitaria' }, { reduzirMovimento: false })
  await w.setProps({ tela: null }) // subiu para o hero: o aparelho some e guarda a tela
  await w.setProps({ tela: { tipo: 'modelo', slug: 'confeitaria' } }) // desceu de novo para as provas
  expect(w.get('.tide').classes()).not.toContain('cover')
  expect(w.text()).toContain(config.segmentos[0].modeloExemplo.nomeNegocio)
})

test('pedir de volta a tela à mostra no meio de uma troca cancela a água', async () => {
  vi.useFakeTimers()
  const w = montar({ tipo: 'conversa', passo: 0 }, { reduzirMovimento: false })
  await w.setProps({ tela: { tipo: 'plano', indice: 3 } })
  expect(w.get('.tide').classes()).toContain('cover')
  await w.setProps({ tela: { tipo: 'conversa', passo: 0 } })
  expect(w.get('.tide').classes()).not.toContain('cover')
  vi.runAllTimers()
  await nextTick()
  expect(w.find('.horario').exists()).toBe(false) // continua na conversa
})

test('perfil do Instagram sem nenhuma imagem de pé avisa a home (instagram-vazio)', async () => {
  const w = montar({ tipo: 'instagram' }, { instagram: dados })
  w.getComponent(TelaPerfilInstagram).vm.$emit('vazio')
  await nextTick()
  expect(w.emitted('instagram-vazio')).toHaveLength(1)
})
