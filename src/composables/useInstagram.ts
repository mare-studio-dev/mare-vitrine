import { useIntersectionObserver } from '@vueuse/core'
import { ref, type Ref } from 'vue'
import { validarResposta } from '../lib/instagram'
import type { RespostaInstagram } from '../lib/instagram'

/**
 * Busca os posts uma única vez, quando o alvo chega a 800px da tela.
 * Qualquer falha (rede, status, JSON, resposta estranha) vira estado "erro" e dados nulos.
 */
export function useInstagram(alvo: Ref<HTMLElement | null>, endpoint: string) {
  const dados = ref<RespostaInstagram | null>(null)
  const estado = ref<'esperando' | 'ok' | 'erro'>('esperando')
  let buscou = false

  async function buscar() {
    try {
      const resposta = await fetch(endpoint)
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`)
      const validada = validarResposta(await resposta.json())
      if (!validada) throw new Error('resposta inválida')
      dados.value = validada
      estado.value = 'ok'
    } catch {
      dados.value = null
      estado.value = 'erro'
    }
  }

  const { stop } = useIntersectionObserver(
    alvo,
    ([entrada]) => {
      if (buscou || !entrada?.isIntersecting) return
      buscou = true
      stop()
      void buscar()
    },
    { rootMargin: '800px' },
  )

  return { dados, estado }
}
