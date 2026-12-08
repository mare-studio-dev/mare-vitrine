import { useEventListener } from '@vueuse/core'
import { inject, onBeforeUnmount, onMounted, reactive, ref, type InjectionKey, type Ref } from 'vue'
import { estadoRolagem, progressoMare } from '../lib/mare'

export interface EstadoRolagem {
  cabecalhoSolido: boolean
  barraVisivel: boolean
}

/** O App fornece este estado; o hero atualiza; cabeçalho e barra leem. */
export const CHAVE_ROLAGEM: InjectionKey<EstadoRolagem> = Symbol('rolagem')

export function criarEstadoRolagem(): EstadoRolagem {
  return reactive({ cabecalhoSolido: false, barraVisivel: false })
}

/**
 * Progresso da maré do hero (p, de 0 a 1) a partir da rolagem.
 *
 * Desempenho: p não passa pelo Vue nem por variável CSS. A cada quadro, `aoMudar(p)`
 * escreve transform/opacity direto nos poucos elementos que se movem. Uma variável CSS
 * no hero obrigava o navegador a recalcular o estilo de tudo dentro dele a cada quadro,
 * o que travava a rolagem em celulares mais fracos. A geometria da seção é medida só na
 * montagem e no resize, então o scroll não lê layout.
 */
export function useMare(alvo: Ref<HTMLElement | null>, aoMudar: (p: number) => void) {
  const compartilhado = inject(CHAVE_ROLAGEM, null)
  // Só mudam ao cruzar os limites, então o Vue re-renderiza poucas vezes.
  const seletorAtivo = ref(false)
  const tituloAtivo = ref(true)

  let topo = 0
  let altura = 0
  let janela = 0
  let quadro = 0
  let ultimo = -1

  function medirGeometria() {
    const el = alvo.value
    if (!el) return
    topo = el.getBoundingClientRect().top + window.scrollY
    altura = el.offsetHeight
    janela = window.innerHeight
    ultimo = -1
  }

  function atualizar() {
    quadro = 0
    const p = progressoMare(topo - window.scrollY, altura, janela)
    if (Math.abs(p - ultimo) > 0.0005) {
      ultimo = p
      aoMudar(p)
    }
    seletorAtivo.value = p > 0.75
    tituloAtivo.value = p <= 0.3
    if (compartilhado) Object.assign(compartilhado, estadoRolagem(window.scrollY, janela))
  }

  function agendar() {
    if (!quadro) quadro = requestAnimationFrame(atualizar)
  }

  useEventListener(window, 'scroll', agendar, { passive: true })
  useEventListener(window, 'resize', () => {
    medirGeometria()
    agendar()
  })
  onMounted(() => {
    medirGeometria()
    atualizar()
  })
  onBeforeUnmount(() => {
    if (quadro) cancelAnimationFrame(quadro)
  })

  return { seletorAtivo, tituloAtivo }
}
