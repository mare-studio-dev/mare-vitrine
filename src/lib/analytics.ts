// Ponto único do analytics.
// Hoje: Cloudflare Web Analytics, ligado no painel do projeto do Pages (Metrics > Web Analytics).
// O Cloudflare injeta o script no deploy e conta visitas por página, origem e Web Vitals, mas não
// registra cliques: o toque no WhatsApp não é medido. Futuro: Plausible, que aceita eventos.
// Para ligar, passe em main.ts a função de envio: (nome, dados) => window.plausible?.(nome, { props: dados }).
// Os botões de WhatsApp têm data-origem (hero, cabecalho, barra, chamada-final, segmento-<slug>...);
// a origem da visita (?ref=, utm) vem de origemAtual(). Para ligar uma ferramenta, passe a função
// de envio dela em main.ts. Nada disso entra na mensagem do WhatsApp.
import { origemAtual, type Origem } from './whatsapp'

export type EnviarEvento = (nome: string, dados: { posicao: string } & Origem) => void

let remover: (() => void) | null = null

export function iniciarAnalytics(enviar: EnviarEvento = () => {}): void {
  pararAnalytics()
  const aoClicar = (evento: MouseEvent) => {
    const alvo = (evento.target as Element | null)?.closest?.('a[data-origem]')
    const posicao = alvo?.getAttribute('data-origem')
    if (!posicao) return
    enviar('clique_whatsapp', { posicao, ...origemAtual() })
  }
  document.addEventListener('click', aoClicar, { capture: true })
  remover = () => document.removeEventListener('click', aoClicar, { capture: true })
}

export function pararAnalytics(): void {
  remover?.()
  remover = null
}
