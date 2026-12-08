// Link do WhatsApp e origem do clique.
// A origem (?ref=, utm_source, utm_campaign) fica só em memória, sem cookie nem storage,
// e nunca entra no texto da mensagem: o cliente não recebe texto estranho.

export type Origem = { ref?: string; utmSource?: string; utmCampaign?: string }

let origem: Origem | null = null

export function linkWhatsApp(numero: string, mensagem: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`
}

/** Lê a origem da URL de entrada. Só a primeira chamada vale. */
export function capturarOrigem(url: string): Origem {
  if (origem) return origem
  const params = new URL(url).searchParams
  const lida: Origem = {}
  const ref = params.get('ref')
  const utmSource = params.get('utm_source')
  const utmCampaign = params.get('utm_campaign')
  if (ref) lida.ref = ref
  if (utmSource) lida.utmSource = utmSource
  if (utmCampaign) lida.utmCampaign = utmCampaign
  origem = lida
  return origem
}

export function origemAtual(): Origem {
  return { ...(origem ?? {}) }
}

/** Só para testes. */
export function _limparOrigem(): void {
  origem = null
}
