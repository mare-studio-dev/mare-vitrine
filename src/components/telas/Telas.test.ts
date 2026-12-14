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

test('TelaConversa mostra o nome do config no cabeçalho', () => {
  const w = mount(TelaConversa, { props: { passo: 0, textos: conversa } })
  expect(w.get('.topo strong').text()).toBe(conversa.nome)
  expect(w.get('.foto').text()).toBe(conversa.nome.charAt(0))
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

test('TelaPerfilInstagram com totalPosts 1 diz "1 post", no singular, com o texto do config', () => {
  const um = { perfil: { ...dados.perfil, totalPosts: 1 }, posts: [dados.posts.find((p) => p.tipo !== 'video')!] }
  const w = mount(TelaPerfilInstagram, { props: { dados: um, textos: config.instagram } })
  expect(w.get('.total').text()).toBe(`1 ${config.instagram.rotuloContagemUm}`)
  expect(w.get('.total').text()).toBe('1 post')
  const varios = { perfil: { ...dados.perfil, totalPosts: 4 }, posts: dados.posts }
  const w2 = mount(TelaPerfilInstagram, { props: { dados: varios, textos: config.instagram } })
  expect(w2.get('.total').text()).toBe(`4 ${config.instagram.rotuloContagemVarios}`)
})

test('TelaPerfilInstagram destaca o primeiro Reel com vídeo, mesmo no índice 2; a grade tem os outros em ordem', () => {
  const [a, b, c, d] = dados.posts
  const reel = { ...c, tipo: 'video' as const, video: '/instagram-exemplo/reel.mp4' }
  const posts = [a, b, reel, d]
  const w = mount(TelaPerfilInstagram, { props: { dados: { perfil: dados.perfil, posts }, textos: config.instagram } })
  expect(w.findAll('video')).toHaveLength(1)
  expect(w.get('video').attributes('src')).toBe('/instagram-exemplo/reel.mp4')
  expect(w.get('a.reel').attributes('href')).toBe(reel.link)
  const links = w.findAll('.grade li a').map((x) => x.attributes('href'))
  expect(links).toEqual([a.link, b.link, d.link])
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

test('TelaPlano 2: digitar um novo preço atualiza o campo', async () => {
  const w = montarPlano(2)
  const campos = w.findAll('input')
  expect(campos).toHaveLength(config.painelDemo.itens.length)
  expect(campos[0].attributes('inputmode')).toBe('decimal')
  expect((campos[0].element as HTMLInputElement).value).toBe(String(config.painelDemo.itens[0][1]))
  await campos[0].setValue('123')
  expect((w.findAll('input')[0].element as HTMLInputElement).value).toBe('123')
  expect((w.findAll('input')[1].element as HTMLInputElement).value).toBe(String(config.painelDemo.itens[1][1]))
  // Cada campo tem rótulo acessível: o nome do item.
  const id = campos[0].attributes('id')!
  expect(w.get(`label[for="${id}"]`).text()).toBe(config.painelDemo.itens[0][0])
})

test('TelaPlano 3 mostra 5 horários', () => {
  const w = montarPlano(3)
  expect(w.findAll('.horario')).toHaveLength(5)
  expect(w.findAll('.horario.ocupado')).toHaveLength(2)
})

// Foco 1: imagem que falha some, nunca aparece quebrada.
const soImagens: RespostaInstagram = {
  perfil: dados.perfil,
  posts: [...dados.posts, { ...dados.posts[1], id: 'quinto', link: 'https://www.instagram.com/marestudio.dev/p/quinto/' }].map((p) => ({ ...p, tipo: 'carrossel' as const })),
}

test('TelaPerfilInstagram: imagem da grade que falha tira o post, e a grade continua sem buraco', async () => {
  const w = mount(TelaPerfilInstagram, { props: { dados: soImagens, textos: config.instagram } })
  expect(w.findAll('.grade li')).toHaveLength(5) // 5 % 3 = 2: as duas últimas esticam
  expect(w.findAll('.grade li.meia')).toHaveLength(2)
  await w.findAll('.grade img')[1].trigger('error')
  const celulas = w.findAll('.grade li')
  expect(celulas).toHaveLength(4) // 4 % 3 = 1: a última ocupa a linha toda
  expect(celulas.map((c) => c.get('a').attributes('href'))).not.toContain(soImagens.posts[1].link)
  expect(celulas.filter((c) => c.classes('larga'))).toHaveLength(1)
  expect(celulas[3].classes()).toContain('larga')
  expect(w.emitted('vazio')).toBeUndefined()
})

test('TelaPerfilInstagram: foto de perfil que falha vira a inicial', async () => {
  const w = mount(TelaPerfilInstagram, { props: { dados, textos: config.instagram } })
  await w.get('.avatar img').trigger('error')
  expect(w.find('.avatar img').exists()).toBe(false)
  expect(w.get('.avatar').text()).toBe('M')
})

test('TelaPerfilInstagram: capa do Reel que falha tira o destaque e o post', async () => {
  const w = mount(TelaPerfilInstagram, { props: { dados: comVideo, textos: config.instagram } })
  await w.get('.reel img').trigger('error')
  expect(w.find('.reel').exists()).toBe(false)
  expect(w.find('video').exists()).toBe(false)
  expect(w.findAll('.grade li a').map((a) => a.attributes('href'))).not.toContain(comVideo.posts[0].link)
})

test('TelaPerfilInstagram: vídeo do Reel que falha tira o destaque; o post fica na grade pela capa', async () => {
  const w = mount(TelaPerfilInstagram, { props: { dados: comVideo, textos: config.instagram } })
  await w.get('video').trigger('error')
  expect(w.find('.reel').exists()).toBe(false)
  expect(w.findAll('.grade li a').map((a) => a.attributes('href'))).toContain(comVideo.posts[0].link)
})

test('TelaPerfilInstagram: se todos os posts falham, avisa (vazio) para o celular sair de cena', async () => {
  const w = mount(TelaPerfilInstagram, { props: { dados: comVideo, textos: config.instagram } })
  await w.get('.reel img').trigger('error')
  for (let i = w.findAll('.grade img').length; i > 0; i--) await w.findAll('.grade img')[0].trigger('error')
  expect(w.findAll('.grade li')).toHaveLength(0)
  expect(w.emitted('vazio')).toHaveLength(1)
})

test('TelaPerfilInstagram: Reel e posts fora do Tab (tabindex -1)', () => {
  const w = mount(TelaPerfilInstagram, { props: { dados: comVideo, textos: config.instagram } })
  const links = w.findAll('a')
  expect(links.length).toBe(comVideo.posts.length)
  for (const a of links) expect(a.attributes('tabindex')).toBe('-1')
})
