// Ponto único do analytics (a ferramenta ainda não foi escolhida: Vercel Analytics ou Plausible).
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
