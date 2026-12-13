import { mount } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { config } from '../../config'
import fixture from '../../lib/__fixtures__/instagram.json'
import { validarResposta, type RespostaInstagram } from '../../lib/instagram'
import TelaConversa from './TelaConversa.vue'
import TelaPerfilInstagram from './TelaPerfilInstagram.vue'
import TelaPlano from './TelaPlano.vue'

const dados = validarResposta(fixture) as RespostaInstagram
// A fixture traz o Reel só com a capa; aqui ele ganha o endereço do vídeo, como na resposta real.
const comVideo: RespostaInstagram = {
  ...dados,
  posts: dados.posts.map((p) => (p.tipo === 'video' ? { ...p, video: '/instagram-exemplo/reel.mp4' } : p)),
}
const conversa = config.viajante.conversa

test('TelaConversa passo 2 mostra as mensagens dos passos 0 a 2 e não a do 3', () => {
  const texto = mount(TelaConversa, { props: { passo: 2, textos: conversa } }).text()
  expect(texto).toContain('Vi o site de vocês')
  expect(texto).toContain('Mandei a proposta')
  expect(texto).toContain('Primeira versão no ar')
  expect(texto).not.toContain('Site publicado no seu domínio')
})

test('TelaConversa passo -1 mostra só o pedido de prévia', () => {
  const w = mount(TelaConversa, { props: { passo: -1, textos: conversa } })
  expect(w.findAll('.balao')).toHaveLength(1)
  expect(w.text()).toContain('Oi! Quero uma prévia.')
})

test('TelaPerfilInstagram com 1 post não deixa célula vazia na grade', () => {
  const um = { perfil: dados.perfil, posts: [dados.posts.find((p) => p.tipo !== 'video')!] }
  const w = mount(TelaPerfilInstagram, { props: { dados: um, textos: config.instagram } })
  const celulas = w.findAll('.grade li')
  expect(celulas).toHaveLength(1)
  expect(celulas[0].find('a img').exists()).toBe(true)
})

test('TelaPerfilInstagram só com Reel mostra o vídeo e nenhuma grade vazia', () => {
  const reel = { perfil: dados.perfil, posts: [comVideo.posts[0]] }
  const w = mount(TelaPerfilInstagram, { props: { dados: reel, textos: config.instagram } })
  expect(w.find('video').exists()).toBe(true)
  expect(w.findAll('.grade li')).toHaveLength(0)
})

test('TelaPerfilInstagram: vídeo mudo, em loop, sem pré-carregar; links seguros', () => {
  const w = mount(TelaPerfilInstagram, { props: { dados: comVideo, textos: config.instagram } })
  const v = w.get('video')
  expect(v.attributes('preload')).toBe('none')
  expect(v.element.muted).toBe(true)
  expect(v.attributes('loop')).toBeDefined()
  expect(v.attributes('playsinline')).toBeDefined()
  for (const a of w.findAll('a')) {
    expect(a.attributes('target')).toBe('_blank')
    expect(a.attributes('rel')).toContain('noopener')
  }
  expect(w.text()).toContain('@marestudio.dev')
})

test('TelaPerfilInstagram: Reel sem endereço de vídeo cai na grade como imagem', () => {
  const w = mount(TelaPerfilInstagram, { props: { dados, textos: config.instagram } })
  expect(w.find('video').exists()).toBe(false)
  expect(w.findAll('.grade li')).toHaveLength(dados.posts.length)
})

test('TelaPerfilInstagram toca o vídeo só quando visível', () => {
  let chamar: (e: { isIntersecting: boolean }[]) => void = () => {}
  class FalsoObservador {
    constructor(cb: typeof chamar) {
      chamar = cb
    }
    observe() {}
    disconnect() {}
  }
  vi.stubGlobal('IntersectionObserver', FalsoObservador)
  const w = mount(TelaPerfilInstagram, { props: { dados: comVideo, textos: config.instagram } })
  const v = w.get('video').element as HTMLVideoElement
  const play = vi.fn(() => Promise.resolve())
  const pause = vi.fn()
  v.play = play
  v.pause = pause
  chamar([{ isIntersecting: true }])
  expect(play).toHaveBeenCalledTimes(1)
  chamar([{ isIntersecting: false }])
  expect(pause).toHaveBeenCalledTimes(1)
  vi.unstubAllGlobals()
})

test('TelaPerfilInstagram sem foto de perfil mostra a inicial', () => {
  const semFoto = { perfil: { usuario: 'marestudio.dev', totalPosts: 4 }, posts: dados.posts }
  const w = mount(TelaPerfilInstagram, { props: { dados: semFoto, textos: config.instagram } })
  expect(w.find('.avatar img').exists()).toBe(false)
  expect(w.get('.avatar').text()).toBe('M')
})

const segmento = config.segmentos[0]
const montarPlano = (indice: number) =>
  mount(TelaPlano, {
    props: { indice, segmento, painel: config.painelDemo, textos: config.viajante, rotuloExemplo: config.interface.modeloExemplo },
  })

test('TelaPlano 0 mostra o modelo do segmento ativo', () => {
  expect(montarPlano(0).text()).toContain(segmento.modeloExemplo.nomeNegocio)
})

test('TelaPlano 1 é a página Sobre com foto e 3 blocos', () => {
  const w = montarPlano(1)
  expect(w.find('img').exists()).toBe(true)
  expect(w.findAll('.bloco')).toHaveLength(3)
})

test('TelaPlano 2 é o mini painel com os itens do painel', () => {
  const w = montarPlano(2)
  expect(w.findAll('.item')).toHaveLength(config.painelDemo.itens.length)
})

test('TelaPlano 3 mostra 5 horários', () => {
  const w = montarPlano(3)
  expect(w.findAll('.horario')).toHaveLength(5)
  expect(w.findAll('.horario.ocupado')).toHaveLength(2)
})
