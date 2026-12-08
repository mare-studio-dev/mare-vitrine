import { useEventListener, usePreferredReducedMotion } from '@vueuse/core'
import { computed, inject, onBeforeUnmount, onMounted, reactive, ref, type InjectionKey, type Ref } from 'vue'
import { estadoRolagem, progressoMare, respiroLateral } from '../lib/mare'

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
 * Progresso da maré do hero (`p`, de 0 a 1) a partir da rolagem.
 * Escuta scroll (passivo, um cálculo por quadro) e resize; mede também na montagem,
 * para o caso de a página abrir já rolada.
 */
export function useMare(alvo: Ref<HTMLElement | null>) {
  const p = ref(0)
  const sx = ref<'5%' | '18%'>('18%')
  const preferencia = usePreferredReducedMotion()
  const reduzirMovimento = computed(() => preferencia.value === 'reduce')
  const compartilhado = inject(CHAVE_ROLAGEM, null)

  let quadro = 0

  function medir() {
    quadro = 0
    const el = alvo.value
    if (!el) return
    const topo = el.getBoundingClientRect().top
    p.value = progressoMare(topo, el.offsetHeight, window.innerHeight)
    sx.value = respiroLateral(window.innerWidth)
    if (compartilhado) Object.assign(compartilhado, estadoRolagem(window.scrollY, window.innerHeight))
  }

  function agendar() {
    if (!quadro) quadro = requestAnimationFrame(medir)
  }

  useEventListener(window, 'scroll', agendar, { passive: true })
  useEventListener(window, 'resize', agendar)
  onMounted(medir)
  onBeforeUnmount(() => {
    if (quadro) cancelAnimationFrame(quadro)
    if (compartilhado) Object.assign(compartilhado, { cabecalhoSolido: true, barraVisivel: true })
  })

  return { p, sx, reduzirMovimento }
}
