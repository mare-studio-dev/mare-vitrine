import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { DESTINOS, useViajante, type Gsap } from './useViajante'

interface ConfigTrigger {
  trigger: HTMLElement
  start: string
  end: string
  pin?: unknown
  onToggle?: (self: { isActive: boolean }) => void
  onEnter: (self: { isActive: boolean }) => void
  onEnterBack: (self: { isActive: boolean }) => void
  onLeave?: (self: { isActive: boolean }) => void
  onLeaveBack?: (self: { isActive: boolean }) => void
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
    refresh: vi.fn(),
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
    // Janelas contíguas, sem sobreposição: só uma seção ativa em cada ponto da rolagem.
    expect(config.start).toBe('top center')
    expect(config.end).toBe('bottom center')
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

test('onEnter chama aoParar com o id da seção; saídas não chamam', async () => {
  const falso = gsapFalso()
  const { aoParar } = montar({ carregarGsap: async () => falso.modulo })
  await flushPromises()
  falso.gatilhos[1].config.onLeave?.({ isActive: false })
  falso.gatilhos[1].config.onLeaveBack?.({ isActive: false })
  expect(aoParar).not.toHaveBeenCalled()
  falso.gatilhos[1].config.onEnter({ isActive: true })
  expect(aoParar).toHaveBeenCalledWith('quem')
})

test('rolar de volta: provas sai por cima e o hero reentra, a parada volta ao hero', async () => {
  const falso = gsapFalso()
  const secoes = [secao('hero'), secao('provas'), secao('precos')]
  const { aoParar } = montar({ carregarGsap: async () => falso.modulo, secoes: () => secoes })
  await flushPromises()
  const [hero, provas] = falso.gatilhos.map((g) => g.config)
  hero.onEnter({ isActive: true }) // página aberta no topo
  hero.onLeave?.({ isActive: false })
  provas.onEnter({ isActive: true })
  provas.onLeaveBack?.({ isActive: false }) // sobe
  hero.onEnterBack({ isActive: true })
  expect(aoParar.mock.calls.map(([s]) => s)).toEqual(['hero', 'provas', 'hero'])
})

test('seção pulada numa rolagem rápida não vira parada (enter + leave no mesmo tick)', async () => {
  const falso = gsapFalso()
  const { aoParar } = montar({ carregarGsap: async () => falso.modulo })
  await flushPromises()
  // O ScrollTrigger chama enterBack e leaveBack em seguida quando a rolagem passa por cima da
  // seção inteira; nesse momento ela não está ativa.
  falso.gatilhos[1].config.onEnterBack({ isActive: false })
  falso.gatilhos[0].config.onEnter({ isActive: false })
  expect(aoParar).not.toHaveBeenCalled()
})

test('a entrada na seção move a camada conforme o lado e só com transform e opacity', async () => {
  const falso = gsapFalso()
  const { camada } = montar({ carregarGsap: async () => falso.modulo })
  await flushPromises()
  falso.gatilhos[0].config.onEnter({ isActive: true }) // provas: direita
  const [alvo, vars] = falso.gsap.to.mock.calls.at(-1)!
  expect(alvo).toBe(camada.value)
  expect(vars).toMatchObject({ opacity: 1, scale: 1, duration: 0.7, ease: 'power3.inOut', overwrite: 'auto' })
  expect(Object.keys(vars).sort()).toEqual(
    ['duration', 'ease', 'opacity', 'overwrite', 'scale', 'x'].sort(),
  )
  falso.gatilhos[1].config.onEnter({ isActive: true }) // quem: fora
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
  falso.gatilhos[0].config.onEnter({ isActive: true })
  expect(falso.gsap.to.mock.calls.at(-1)![1]).toMatchObject({ x: DESTINOS.centro.x, opacity: 1 })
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

test('data-parada vence o id do elemento (bloco do Instagram sem id próprio)', async () => {
  const falso = gsapFalso()
  const bloco = document.createElement('div')
  bloco.dataset.parada = 'instagram'
  const { aoParar } = montar({ carregarGsap: async () => falso.modulo, secoes: () => [bloco] })
  await flushPromises()
  falso.gatilhos[0].config.onEnter({ isActive: true })
  expect(aoParar).toHaveBeenCalledWith('instagram')
})

test('passar coloca a camada sobre o retângulo dado e anima até o lado, só com transform e opacity', async () => {
  const falso = gsapFalso()
  const { retorno, camada } = montar({ carregarGsap: async () => falso.modulo })
  await flushPromises()
  const el = camada.value!
  el.getBoundingClientRect = () => ({ left: 1000, top: 100, width: 200, height: 400 }) as DOMRect
  retorno.passar({ left: 900, top: 50, width: 100, height: 200 } as DOMRect, 'direita')
  const colocar = falso.gsap.set.mock.calls.at(-1)!
  expect(colocar[0]).toBe(el)
  // Centro do hero (950, 150) menos o centro da camada (1100, 300); metade do tamanho.
  expect(colocar[1]).toMatchObject({ x: -150, y: -150, scale: 0.5, opacity: 1 })
  const [alvo, vars] = falso.gsap.to.mock.calls.at(-1)!
  expect(alvo).toBe(el)
  expect(vars).toMatchObject({ x: DESTINOS.direita.x, y: 0, scale: 1, opacity: 1 })
  for (const k of Object.keys(vars)) expect(['x', 'y', 'scale', 'opacity', 'duration', 'ease', 'overwrite']).toContain(k)
})

test('esquerda leva a camada até a borda esquerda do conteúdo (1240px no máximo)', () => {
  const largura = window.innerWidth
  window.innerWidth = 1920
  const el = { offsetWidth: 260 } as HTMLElement
  const x = DESTINOS.esquerda.x as (i: number, alvo: HTMLElement) => number
  expect(x(0, el)).toBe(-(1240 - 260))
  window.innerWidth = 1366
  expect(x(0, el)).toBeCloseTo(-(1366 * 0.9 - 260))
  window.innerWidth = largura
})

test('atualizar recalcula os triggers depois que o layout muda', async () => {
  const falso = gsapFalso()
  const refresh = vi.fn()
  ;(falso.ScrollTrigger as unknown as { refresh: typeof refresh }).refresh = refresh
  const { retorno } = montar({ carregarGsap: async () => falso.modulo })
  retorno.atualizar() // antes de pronto: nada
  expect(refresh).not.toHaveBeenCalled()
  await flushPromises()
  retorno.atualizar()
  expect(refresh).toHaveBeenCalledTimes(1)
})

/** ResizeObserver de mentira: guarda as instâncias para o teste disparar o callback. */
function resizeObserverFalso() {
  const instancias: { alvos: Element[]; disparar: () => void; disconnect: ReturnType<typeof vi.fn> }[] = []
  class RO {
    alvos: Element[] = []
    disconnect = vi.fn()
    cb: ResizeObserverCallback
    constructor(cb: ResizeObserverCallback) {
      this.cb = cb
      instancias.push(this as never)
    }
    observe(el: Element) {
      this.alvos.push(el)
    }
    unobserve() {}
    disparar() {
      this.cb([], this as never)
    }
  }
  vi.stubGlobal('ResizeObserver', RO)
  return instancias
}

test('altura da página mudando (linha aberta, details) chama ScrollTrigger.refresh com debounce de 150 ms', async () => {
  vi.useFakeTimers()
  try {
    const instancias = resizeObserverFalso()
    const falso = gsapFalso()
    montar({ carregarGsap: async () => falso.modulo })
    await flushPromises()
    expect(instancias).toHaveLength(1)
    expect(instancias[0].alvos).toEqual([document.body])
    instancias[0].disparar()
    vi.advanceTimersByTime(100)
    instancias[0].disparar()
    vi.advanceTimersByTime(100)
    expect(falso.ScrollTrigger.refresh).not.toHaveBeenCalled()
    vi.advanceTimersByTime(60)
    expect(falso.ScrollTrigger.refresh).toHaveBeenCalledTimes(1)
  } finally {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  }
})

test('ao ficar inativo, desliga o ResizeObserver e o refresh pendente', async () => {
  vi.useFakeTimers()
  try {
    const instancias = resizeObserverFalso()
    const falso = gsapFalso()
    const { ativo } = montar({ carregarGsap: async () => falso.modulo })
    await flushPromises()
    instancias[0].disparar()
    ativo.value = false
    await nextTick()
    expect(instancias[0].disconnect).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(500)
    expect(falso.ScrollTrigger.refresh).not.toHaveBeenCalled()
  } finally {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  }
})

test('ao desmontar, desliga o ResizeObserver', async () => {
  const instancias = resizeObserverFalso()
  try {
    const falso = gsapFalso()
    const { app } = montar({ carregarGsap: async () => falso.modulo })
    await flushPromises()
    app.unmount()
    expect(instancias[0].disconnect).toHaveBeenCalledTimes(1)
  } finally {
    vi.unstubAllGlobals()
  }
})

test('inativo não cria ResizeObserver', async () => {
  const instancias = resizeObserverFalso()
  try {
    montar({ ativo: ref(false), carregarGsap: vi.fn() })
    await flushPromises()
    expect(instancias).toHaveLength(0)
  } finally {
    vi.unstubAllGlobals()
  }
})
