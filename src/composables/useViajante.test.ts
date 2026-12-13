import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { DESTINOS, useViajante, type Gsap } from './useViajante'

interface ConfigTrigger {
  trigger: HTMLElement
  start: string
  end: string
  pin?: unknown
  onToggle: (self: { isActive: boolean }) => void
}

function gsapFalso() {
  const gatilhos: { config: ConfigTrigger; kill: ReturnType<typeof vi.fn> }[] = []
  const gsap = { registerPlugin: vi.fn(), to: vi.fn(), set: vi.fn(), killTweensOf: vi.fn() }
  const ScrollTrigger = {
    create: vi.fn((config: ConfigTrigger) => {
      const gatilho = { config, kill: vi.fn() }
      gatilhos.push(gatilho)
      return gatilho
    }),
    getAll: vi.fn(() => []),
  }
  return { gsap, ScrollTrigger, gatilhos, modulo: { gsap, ScrollTrigger } as unknown as Gsap }
}

function secao(id: string) {
  const el = document.createElement('section')
  el.id = id
  return el
}

function montar(opcoes: Partial<Parameters<typeof useViajante>[0]> & { carregarGsap: () => Promise<Gsap> }) {
  const camada = ref<HTMLElement | null>(document.createElement('div'))
  const ativo = ref(opcoes.ativo?.value ?? true)
  const aoParar = vi.fn()
  const secoes = [secao('provas'), secao('quem')]
  let retorno!: ReturnType<typeof useViajante>
  const App = defineComponent({
    setup() {
      retorno = useViajante({ camada, ativo, secoes: () => secoes, aoParar, ...opcoes })
      return () => null
    },
  })
  const app = mount(App)
  return { app, camada, ativo, aoParar, secoes, retorno }
}

afterEach(() => vi.restoreAllMocks())

test('não carrega GSAP quando ativo = false', async () => {
  const carregarGsap = vi.fn()
  const { retorno } = montar({ ativo: ref(false), carregarGsap })
  await flushPromises()
  expect(carregarGsap).not.toHaveBeenCalled()
  expect(retorno.pronto.value).toBe(false)
})

test('cria um trigger por seção e nenhum com pin', async () => {
  const falso = gsapFalso()
  const { retorno } = montar({ carregarGsap: async () => falso.modulo })
  await flushPromises()
  expect(falso.gsap.registerPlugin).toHaveBeenCalledWith(falso.ScrollTrigger)
  expect(falso.gatilhos).toHaveLength(2)
  for (const { config } of falso.gatilhos) {
    expect(config.start).toBe('top 60%')
    expect(config.end).toBe('bottom 40%')
    expect('pin' in config).toBe(false)
  }
  expect(retorno.pronto.value).toBe(true)
})

test('ao ficar inativo, mata só os triggers criados e limpa a camada', async () => {
  const falso = gsapFalso()
  const { ativo, camada } = montar({ carregarGsap: async () => falso.modulo })
  await flushPromises()
  ativo.value = false
  await nextTick()
  for (const g of falso.gatilhos) expect(g.kill).toHaveBeenCalledTimes(1)
  expect(falso.ScrollTrigger.getAll).not.toHaveBeenCalled()
  expect(falso.gsap.set).toHaveBeenCalledWith(camada.value, { clearProps: 'all' })
})

test('ao desmontar, mata os triggers e limpa a camada', async () => {
  const falso = gsapFalso()
  const { app, camada } = montar({ carregarGsap: async () => falso.modulo })
  await flushPromises()
  app.unmount()
  for (const g of falso.gatilhos) expect(g.kill).toHaveBeenCalledTimes(1)
  expect(falso.gsap.set).toHaveBeenCalledWith(camada.value, { clearProps: 'all' })
})

test('ao ficar inativo, mata o tween da camada antes de limpar as props', async () => {
  const falso = gsapFalso()
  const { ativo, camada } = montar({ carregarGsap: async () => falso.modulo })
  await flushPromises()
  ativo.value = false
  await nextTick()
  expect(falso.gsap.killTweensOf).toHaveBeenCalledWith(camada.value)
  const ordemKill = falso.gsap.killTweensOf.mock.invocationCallOrder.at(-1)!
  const ordemLimpeza = falso.gsap.set.mock.invocationCallOrder.at(-1)!
  expect(ordemKill).toBeLessThan(ordemLimpeza)
})

test('ao desmontar, mata o tween da camada antes de limpar as props', async () => {
  const falso = gsapFalso()
  const { app, camada } = montar({ carregarGsap: async () => falso.modulo })
  await flushPromises()
  app.unmount()
  expect(falso.gsap.killTweensOf).toHaveBeenCalledWith(camada.value)
  const ordemKill = falso.gsap.killTweensOf.mock.invocationCallOrder.at(-1)!
  const ordemLimpeza = falso.gsap.set.mock.invocationCallOrder.at(-1)!
  expect(ordemKill).toBeLessThan(ordemLimpeza)
})

test('onToggle de entrada chama aoParar com o id da seção; saída não chama', async () => {
  const falso = gsapFalso()
  const { aoParar } = montar({ carregarGsap: async () => falso.modulo })
  await flushPromises()
  falso.gatilhos[1].config.onToggle({ isActive: false })
  expect(aoParar).not.toHaveBeenCalled()
  falso.gatilhos[1].config.onToggle({ isActive: true })
  expect(aoParar).toHaveBeenCalledWith('quem')
})

test('a entrada na seção move a camada conforme o lado e só com transform e opacity', async () => {
  const falso = gsapFalso()
  const { camada } = montar({ carregarGsap: async () => falso.modulo })
  await flushPromises()
  falso.gatilhos[0].config.onToggle({ isActive: true }) // provas: direita
  const [alvo, vars] = falso.gsap.to.mock.calls.at(-1)!
  expect(alvo).toBe(camada.value)
  expect(vars).toMatchObject({ opacity: 1, scale: 1, duration: 0.7, ease: 'power3.inOut', overwrite: 'auto' })
  expect(Object.keys(vars).sort()).toEqual(
    ['duration', 'ease', 'opacity', 'overwrite', 'scale', 'x'].sort(),
  )
  falso.gatilhos[1].config.onToggle({ isActive: true }) // quem: fora
  expect(falso.gsap.to.mock.calls.at(-1)![1]).toMatchObject({ opacity: 0, scale: 0.9 })
})

test('ladoDe substitui a consulta às paradas e mover usa o lado dado', async () => {
  const falso = gsapFalso()
  const { retorno } = montar({
    carregarGsap: async () => falso.modulo,
    ladoDe: () => 'centro',
  })
  retorno.mover('esquerda') // antes de o GSAP estar pronto: não faz nada
  expect(falso.gsap.to).not.toHaveBeenCalled()
  await flushPromises()
  falso.gatilhos[0].config.onToggle({ isActive: true })
  expect(falso.gsap.to.mock.calls.at(-1)![1]).toMatchObject({ x: 0, opacity: 1 })
  retorno.mover('esquerda')
  expect(falso.gsap.to.mock.calls.at(-1)![1].x).toBe(DESTINOS.esquerda.x)
  expect(DESTINOS.esquerda.x).not.toBe(DESTINOS.direita.x)
})

test('ativação velha não cria triggers (ativo true, false, true durante o import)', async () => {
  const falso = gsapFalso()
  const pendentes: ((m: Gsap) => void)[] = []
  const carregarGsap = vi.fn(() => new Promise<Gsap>((r) => pendentes.push(r)))
  const { ativo } = montar({ carregarGsap })
  ativo.value = false
  await nextTick()
  ativo.value = true
  await nextTick()
  expect(pendentes).toHaveLength(2)
  pendentes[0](falso.modulo) // a velha resolve primeiro
  await flushPromises()
  expect(falso.gatilhos).toHaveLength(0)
  pendentes[1](falso.modulo)
  await flushPromises()
  expect(falso.gatilhos).toHaveLength(2) // só a ativação atual criou
})

test('falha ao carregar o GSAP não quebra e deixa pronto = false', async () => {
  const { retorno } = montar({ carregarGsap: () => Promise.reject(new Error('rede')) })
  await flushPromises()
  expect(retorno.pronto.value).toBe(false)
})
