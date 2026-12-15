import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { config } from '../config'
import type { RespostaInstagram } from '../lib/instagram'
import SecaoInstagram from './SecaoInstagram.vue'

const posts: RespostaInstagram['posts'] = [
  { id: 'a', tipo: 'video', imagem: '/a.webp', link: 'https://www.instagram.com/p/a/', legenda: 'Reel um', data: '2026-12-13T10:00:00-03:00' },
  { id: 'b', tipo: 'imagem', imagem: '/b.webp', link: 'https://www.instagram.com/p/b/', legenda: 'Post dois', data: '2026-12-12T10:00:00-03:00' },
  { id: 'c', tipo: 'carrossel', imagem: '/c.webp', link: 'https://www.instagram.com/p/c/', legenda: 'Post três', data: '2026-12-11T10:00:00-03:00' },
  { id: 'd', tipo: 'imagem', imagem: '/d.webp', link: 'https://www.instagram.com/p/d/', legenda: 'Post quatro', data: '2026-12-10T10:00:00-03:00' },
]
const dados = (n: number): RespostaInstagram => ({
  perfil: { usuario: 'marestudio.dev', foto: '/f.webp', totalPosts: n },
  posts: posts.slice(0, n),
})

const montar = (d: RespostaInstagram | null, modo: 'faixa' | 'texto' = 'faixa') =>
  mount(SecaoInstagram, { props: { textos: config.instagram, dados: d, modo } })

test('sem dados não renderiza a seção', () => {
  expect(montar(null).find('section').exists()).toBe(false)
})

test('com 4 posts: 4 links para o Instagram, o primeiro com o rótulo Reel', () => {
  const w = montar(dados(4))
  const links = w.findAll('a.cartao')
  expect(links).toHaveLength(4)
  for (const l of links) {
    expect(l.attributes('target')).toBe('_blank')
    expect(l.attributes('rel')).toBe('noopener')
  }
  expect(links[0].text()).toContain('Reel')
  expect(links[1].text()).not.toContain('Reel')
  expect(w.find('section').attributes('id')).toBe('instagram')
})

test('com 1 post: mostra 1 cartão e o botão Seguir', () => {
  const w = montar(dados(1))
  expect(w.findAll('a.cartao')).toHaveLength(1)
  expect(w.find('.faixa-posts').element.children).toHaveLength(1)
  expect(w.find('a.seguir').text()).toBe(config.instagram.botao)
})

test('imagem que falha some', async () => {
  const w = montar(dados(4))
  await w.findAll('a.cartao img')[1].trigger('error')
  expect(w.findAll('a.cartao')).toHaveLength(3)
})

test('modo texto não mostra a faixa, mas mostra o botão Seguir para o perfil', () => {
  const w = montar(dados(4), 'texto')
  expect(w.find('.faixa-posts').exists()).toBe(false)
  const seguir = w.get('a.seguir')
  expect(seguir.attributes('href')).toBe(config.instagram.url)
  expect(seguir.attributes('target')).toBe('_blank')
  expect(seguir.attributes('rel')).toBe('noopener')
})

test('todas as imagens falham: a seção some', async () => {
  const w = montar(dados(4))
  for (const img of w.findAll('a.cartao img')) await img.trigger('error')
  expect(w.find('section').exists()).toBe(false)
  expect(w.find('.faixa-posts').exists()).toBe(false)
})

test('post sem legenda usa o rótulo do post como alt', () => {
  const d = dados(1)
  d.posts[0] = { ...d.posts[0], legenda: '' }
  const w = montar(d)
  expect(w.get('a.cartao img').attributes('alt')).toBe(config.instagram.rotuloPost)
})

test('modo texto: os posts viram uma lista só para leitor de tela, com um link acessível por post', () => {
  const d = dados(4)
  d.posts[2] = { ...d.posts[2], legenda: '' }
  const w = montar(d, 'texto')
  const lista = w.get('ul.so-leitor')
  const links = lista.findAll('a')
  expect(links).toHaveLength(4)
  expect(links.map((a) => a.attributes('href'))).toEqual(d.posts.map((p) => p.link))
  for (const l of links) {
    expect(l.attributes('target')).toBe('_blank')
    expect(l.attributes('rel')).toBe('noopener')
  }
  // Nome acessível: a legenda; sem legenda, o rótulo do post do config.
  expect(links.map((a) => a.text())).toEqual(['Reel um', 'Post dois', config.instagram.rotuloPost, 'Post quatro'])
  expect(w.find('img').exists()).toBe(false)
})
