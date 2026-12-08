import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { config } from '../config'
import { linkWhatsApp } from '../lib/whatsapp'

/** Mensagem do segmento quando a página é de um segmento; a padrão no resto do site. */
export function useLinkWhatsApp() {
  const rota = useRoute()
  return computed(() => {
    const segmento = config.segmentos.find((s) => s.slug === rota.params.segmento)
    const mensagem = segmento?.paginaSegmento.mensagemWhatsApp ?? config.whatsapp.mensagemPadrao
    return linkWhatsApp(config.whatsapp.numero, mensagem)
  })
}
