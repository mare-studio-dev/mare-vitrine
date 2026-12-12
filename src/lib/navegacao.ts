import type { RouteLocationRaw } from 'vue-router'

/** "#precos" é seção da home (funciona vindo de qualquer página); "/modelos" é rota. */
export function rotaDoDestino(destino: string): RouteLocationRaw {
  return destino.startsWith('#') ? { path: '/', hash: destino } : destino
}
