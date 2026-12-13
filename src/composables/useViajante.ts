import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { PARADAS, type Lado } from '../lib/viajante'

export interface Gsap {
  gsap: typeof import('gsap').gsap
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger
}

/**
 * Para onde a camada vai em cada lado. A camada é `position: fixed`, começa centrada na vertical
 * do lado direito, então `x` é uma translação a partir dali: 0 = coluna da direita,
 * negativo = para a esquerda. Só transform e opacity. Números para ajustar na Tarefa 15.
 */
export const DESTINOS: Record<Lado, { x: number | string; opacity: number; scale: number }> = {
  direita: { x: 0, opacity: 1, scale: 1 },
  esquerda: { x: '-62vw', opacity: 1, scale: 1 },
  centro: { x: 0, opacity: 1, scale: 1 },
  fora: { x: 0, opacity: 0, scale: 0.9 },
}

function ladoPadrao(secao: string): Lado {
  return PARADAS.find((p) => p.secao === secao)?.lado ?? 'fora'
}

function carregarPadrao(): Promise<Gsap> {
  return Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([g, st]) => ({
    gsap: g.gsap,
    ScrollTrigger: st.ScrollTrigger,
  }))
}

interface Opcoes {
  camada: Ref<HTMLElement | null>
  ativo: Ref<boolean>
  secoes: () => HTMLElement[]
  aoParar: (secao: string) => void
  ladoDe?: (secao: string) => Lado
  carregarGsap?: () => Promise<Gsap>
}

/**
 * Carrega GSAP + ScrollTrigger só quando `ativo` e move a camada fixa do celular viajante
 * conforme a seção em foco. Nunca usa `pin`: a altura das seções não muda.
 */
export function useViajante(opcoes: Opcoes) {
  const { camada, ativo, secoes, aoParar, ladoDe = ladoPadrao, carregarGsap = carregarPadrao } = opcoes
  const pronto = ref(false)
  let gsapAtual: Gsap | null = null
  let gatilhos: { kill: () => void }[] = []
  let geracao = 0

  function mover(lado: Lado) {
    if (!gsapAtual || !camada.value) return
    const { x, opacity, scale } = DESTINOS[lado]
    gsapAtual.gsap.to(camada.value, {
      x,
      opacity,
      scale,
      duration: 0.7,
      ease: 'power3.inOut',
      overwrite: 'auto',
    })
  }

  function desfazer() {
    for (const g of gatilhos) g.kill()
    gatilhos = []
    if (gsapAtual && camada.value) {
      // Mata o tween em curso (0,7 s): sem isso ele continuaria escrevendo transform e opacity.
      gsapAtual.gsap.killTweensOf(camada.value)
      gsapAtual.gsap.set(camada.value, { clearProps: 'all' })
    }
    gsapAtual = null
    pronto.value = false
  }

  async function montar(minha: number) {
    let modulo: Gsap
    try {
      modulo = await carregarGsap()
    } catch {
      return
    }
    // Ativação velha: o `ativo` mudou (ou desmontou) enquanto o import carregava.
    if (minha !== geracao) return
    modulo.gsap.registerPlugin(modulo.ScrollTrigger)
    gsapAtual = modulo
    gatilhos = secoes().map((el) =>
      modulo.ScrollTrigger.create({
        trigger: el,
        start: 'top 60%',
        end: 'bottom 40%',
        onToggle: (self) => {
          if (!self.isActive) return
          mover(ladoDe(el.id))
          aoParar(el.id)
        },
      }),
    )
    pronto.value = true
  }

  watch(
    ativo,
    (ligado) => {
      geracao++
      desfazer()
      if (ligado) void montar(geracao)
    },
    { immediate: true },
  )

  onBeforeUnmount(() => {
    geracao++
    desfazer()
  })

  return { pronto, mover }
}
