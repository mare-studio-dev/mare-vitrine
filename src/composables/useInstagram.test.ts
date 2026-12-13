import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { ref } from 'vue'
import exemplo from '../../public/instagram-exemplo.json'
import { useInstagram } from './useInstagram'

let aoCruzar: (e: { isIntersecting: boolean }[]) => void = () => {}
beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: typeof aoCruzar) {
        aoCruzar = cb
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})
afterEach(() => vi.unstubAllGlobals())

async function rodar(resposta: () => Promise<unknown>) {
  const fetchMock = vi.fn(resposta)
  vi.stubGlobal('fetch', fetchMock)
  const alvo = ref<HTMLElement | null>(document.createElement('div'))
  const r = useInstagram(alvo, '/x.json')
  await flushPromises()
  aoCruzar([{ isIntersecting: true }])
  await flushPromises()
  return { ...r, fetchMock }
}

test('busca uma vez quando chega perto e valida a resposta', async () => {
  const r = await rodar(async () => ({ ok: true, json: async () => exemplo }))
  expect(r.estado.value).toBe('ok')
  expect(r.dados.value?.posts.length).toBe(4)
  aoCruzar([{ isIntersecting: true }])
  await flushPromises()
  expect(r.fetchMock).toHaveBeenCalledTimes(1)
})

test('status HTTP com erro vira estado erro', async () => {
  const r = await rodar(async () => ({ ok: false, json: async () => exemplo }))
  expect(r.estado.value).toBe('erro')
  expect(r.dados.value).toBeNull()
})

test('JSON inválido ou resposta estranha vira estado erro', async () => {
  const a = await rodar(async () => ({ ok: true, json: async () => { throw new Error('x') } }))
  expect(a.estado.value).toBe('erro')
  const b = await rodar(async () => ({ ok: true, json: async () => ({ posts: [] }) }))
  expect(b.estado.value).toBe('erro')
  expect(b.dados.value).toBeNull()
})

test('falha de rede vira estado erro', async () => {
  const r = await rodar(async () => { throw new Error('rede') })
  expect(r.estado.value).toBe('erro')
})
