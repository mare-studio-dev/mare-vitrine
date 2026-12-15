import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import HomeView from './HomeView.vue'
import { config } from '../config'
import { listaNoAr } from '../lib/noAr'

vi.mock('vue-router', () => ({ useRoute: () => ({ name: 'home', params: {} }) }))

// O celular viajante (e o GSAP que vem com ele) vira um componente vazio que só emite "parar".
vi.mock('../components/CelularViajante.vue', async () => {
  const { defineComponent, h } = await import('vue')
  return {
    __esModule: true,
    default: defineComponent({
      name: 'CelularViajante',
      props: ['tela', 'secoes', 'ladoDe', 'retanguloHero'],
      emits: ['parar'],
      setup: () => () => h('div'),
    }),
  }
})

const Hero = defineComponent({
  name: 'HeroMare',
  props: ['ativo', 'ocupado', 'celularOculto'],
  emits: ['escolher', 'ocupado'],
  setup: () => () => h('section', { id: 'hero' }),
})

// Cada seção filha vira uma <section> com o id real, para testar a ordem sem montar tudo.
const secao = (nome: string, id: string) =>
  defineComponent({
    name: nome,
    props: ['modo', 'semSite', 'ativo', 'dados'],
    emits: ['focar', 'itens'],
    setup: () => () => h('section', { id }),
  })

const Viajante = { name: 'CelularViajante' }

/** Ouvintes de "change" das media queries, para ligar "reduzir movimento" com a página aberta. */
let ouvintesMedia: { q: string; fn: (e: { matches: boolean }) => void }[] = []

function janela(largura: number, reduzir = false) {
  window.innerWidth = largura
  ouvintesMedia = []
  window.matchMedia = ((q: string) => ({
    matches: reduzir && q.includes('reduce'),
    media: q,
    addEventListener(_tipo: string, fn: (e: { matches: boolean }) => void) {
      ouvintesMedia.push({ q, fn })
    },
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

/** O sistema liga ou desliga "reduzir movimento" com a página aberta. */
function mudarReduzirMovimento(reduzir: boolean) {
  for (const { q, fn } of ouvintesMedia) if (q.includes('reduce')) fn({ matches: reduzir && q.includes('reduce') })
}

const larguraOriginal = window.innerWidth
const matchMediaOriginal = window.matchMedia
beforeEach(() => janela(390))
afterEach(() => {
  window.innerWidth = larguraOriginal
  window.matchMedia = matchMediaOriginal
})

function montar(anexar = false) {
  return mount(HomeView, {
    attachTo: anexar ? document.body : undefined,
    global: {
      stubs: {
        HeroMare: Hero,
        FaixaProvas: secao('FaixaProvas', 'provas'),
        SecaoCanais: secao('SecaoCanais', 'precos'),
        SecaoNoAr: secao('SecaoNoAr', 'no-ar'),
        DemoPainel: secao('DemoPainel', 'painel'),
        PassosComoFunciona: secao('PassosComoFunciona', 'passos'),
        SecaoQuemFaz: secao('SecaoQuemFaz', 'quem'),
        SecaoInstagram: secao('SecaoInstagram', 'instagram'),
        PerguntasFrequentes: secao('PerguntasFrequentes', 'perguntas'),
        ChamadaFinal: secao('ChamadaFinal', 'contato'),
      },
    },
  })
}

test('ordem das seções da home', () => {
  const ids = montar()
    .findAll('section')
    .map((s) => s.attributes('id'))
  expect(ids).toEqual(['hero', 'provas', 'precos', 'no-ar', 'painel', 'passos', 'quem', 'instagram', 'perguntas', 'contato'])
})

test('cliques nas pílulas durante a troca continuam ignorados', async () => {
  const w = montar()
  const hero = w.getComponent(Hero)
  hero.vm.$emit('escolher', 'pousada')
  hero.vm.$emit('ocupado', true)
  hero.vm.$emit('escolher', 'estetica')
  hero.vm.$emit('ocupado', false)
  await w.vm.$nextTick()
  expect(hero.props('ativo')).toBe('pousada')
})

test('o botão "Ver modelos" do hero aponta para a seção No ar', () => {
  expect(config.hero.botaoModelos.destino).toBe('#no-ar')
})

/** Espera o import() do celular viajante (componente assíncrono) terminar. */
async function carregar() {
  await vi.dynamicImportSettled()
  await flushPromises()
}

async function parar(w: ReturnType<typeof montar>, secao: string) {
  w.getComponent(Viajante).vm.$emit('parar', secao)
  await nextTick()
}

const acharSecao = (w: ReturnType<typeof montar>, nome: string) => w.getComponent({ name: nome })

test('com largura 1366 e sem reduzir movimento, Instagram em modo texto e painel sem site', async () => {
  janela(1366)
  const w = montar()
  await carregar()
  expect(w.findComponent(Viajante).exists()).toBe(true)
  expect(acharSecao(w, 'SecaoInstagram').props('modo')).toBe('texto')
  expect(acharSecao(w, 'DemoPainel').props('semSite')).toBe(true)
})

test('com 390, sem CelularViajante e Instagram em faixa', async () => {
  janela(390)
  const w = montar()
  await carregar()
  expect(w.findComponent(Viajante).exists()).toBe(false)
  expect(acharSecao(w, 'SecaoInstagram').props('modo')).toBe('faixa')
  expect(acharSecao(w, 'DemoPainel').props('semSite')).toBe(false)
})

test('com reduzir movimento, mesmo em 1366, sem CelularViajante e Instagram em faixa', async () => {
  janela(1366, true)
  const w = montar()
  await carregar()
  expect(w.findComponent(Viajante).exists()).toBe(false)
  expect(acharSecao(w, 'SecaoInstagram').props('modo')).toBe('faixa')
})

/** No meio da home (preços): celular do hero escondido, painel sem site, raias abertas. */
async function emCenaNosPrecos(w: ReturnType<typeof montar>) {
  await parar(w, 'precos')
  await nextTick()
  expect(w.getComponent(Hero).props('celularOculto')).toBe(true)
  expect(acharSecao(w, 'DemoPainel').props('semSite')).toBe(true)
  expect(w.get('.home').classes()).toContain('viajando')
}

/** Tudo de volta aos blocos: viajante desmontado, celular do hero visível, painel com site. */
function emBlocos(w: ReturnType<typeof montar>) {
  expect(w.findComponent(Viajante).exists()).toBe(false)
  expect(w.getComponent(Hero).props('celularOculto')).toBe(false)
  expect(acharSecao(w, 'DemoPainel').props('semSite')).toBe(false)
  expect(w.get('.home').classes()).not.toContain('viajando')
  expect(acharSecao(w, 'SecaoInstagram').props('modo')).toBe('faixa')
}

test('trocar a largura de 1366 para 800 no meio da home desmonta o viajante e volta aos blocos', async () => {
  janela(1366)
  const w = montar()
  await carregar()
  expect(w.findComponent(Viajante).exists()).toBe(true)
  await emCenaNosPrecos(w)
  window.innerWidth = 800
  window.dispatchEvent(new Event('resize'))
  await nextTick()
  emBlocos(w)
})

test('ligar "reduzir movimento" no meio da home desmonta o viajante e volta aos blocos', async () => {
  janela(1366)
  const w = montar()
  await carregar()
  await emCenaNosPrecos(w)
  mudarReduzirMovimento(true)
  await nextTick()
  emBlocos(w)
})

test('cada parada escolhe a tela; hover em Canais força o plano e sair da seção limpa', async () => {
  janela(1366)
  const w = montar()
  await carregar()
  const tela = () => w.getComponent(Viajante).props('tela')
  expect(tela()).toBeNull()
  await parar(w, 'precos')
  await nextTick()
  expect(tela()).toEqual({ tipo: 'plano', indice: 0 })
  acharSecao(w, 'SecaoCanais').vm.$emit('focar', 2)
  await nextTick()
  expect(tela()).toEqual({ tipo: 'plano', indice: 2 })
  expect(acharSecao(w, 'SecaoCanais').props('ativo')).toBe(2)
  await parar(w, 'no-ar')
  await nextTick()
  // Slug vazio da parada vira o primeiro trabalho da lista.
  expect(tela()).toEqual({ tipo: 'trabalho', slug: listaNoAr(config)[0].slug })
  acharSecao(w, 'SecaoNoAr').vm.$emit('focar', 'padaria')
  await nextTick()
  expect(tela()).toEqual({ tipo: 'trabalho', slug: 'padaria' })
  await parar(w, 'painel')
  await nextTick()
  expect(tela()).toEqual({ tipo: 'painel' })
})

test('a parada provas usa o modelo do segmento escolhido no hero', async () => {
  janela(1366)
  const w = montar()
  await carregar()
  w.getComponent(Hero).vm.$emit('escolher', 'pousada')
  await parar(w, 'provas')
  await nextTick()
  expect(w.getComponent(Viajante).props('tela')).toEqual({ tipo: 'modelo', slug: 'pousada' })
})

test('sem dados do Instagram, a parada do Instagram some (tela null)', async () => {
  janela(1366)
  const w = montar()
  await carregar()
  await parar(w, 'instagram')
  await nextTick()
  expect(w.getComponent(Viajante).props('tela')).toBeNull()
})

test('o celular do hero se esconde depois da passagem e volta ao subir para o hero', async () => {
  janela(1366)
  const w = montar()
  await carregar()
  const hero = w.getComponent(Hero)
  expect(hero.props('celularOculto')).toBe(false)
  await parar(w, 'provas')
  await nextTick()
  expect(hero.props('celularOculto')).toBe(true)
  await parar(w, 'hero')
  await nextTick()
  expect(hero.props('celularOculto')).toBe(false)
  expect(w.getComponent(Viajante).props('tela')).toBeNull()
})

test('a conversa dos passos avança no mesmo percurso do trigger (do meio da tela ao meio da tela)', async () => {
  janela(1366)
  window.innerHeight = 800
  const w = montar(true)
  await carregar()
  await parar(w, 'passos')
  const el = document.getElementById('passos')!
  const caixa = (top: number) => () => ({ top, height: 1000 }) as DOMRect
  // Topo da seção no meio da tela: início do percurso.
  el.getBoundingClientRect = caixa(400)
  window.dispatchEvent(new Event('scroll'))
  await nextTick()
  expect(w.getComponent(Viajante).props('tela')).toEqual({ tipo: 'conversa', passo: 0 })
  // Três quartos da seção já passaram do meio: último passo (3).
  el.getBoundingClientRect = caixa(-350)
  window.dispatchEvent(new Event('scroll'))
  await nextTick()
  expect(w.getComponent(Viajante).props('tela')).toEqual({ tipo: 'conversa', passo: 3 })
  w.unmount()
})
