<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { rotaDoDestino } from '../lib/navegacao'
import type { LinkNavegacao } from '../tipos'
import BotaoWhatsApp from './BotaoWhatsApp.vue'
import LogoMare from './LogoMare.vue'

defineProps<{
  marca: string
  navegacao: LinkNavegacao[]
  linkWhatsApp: string
  textoWhatsApp: string
  rotuloInicio: string
  /** Transparente sobre a foto do hero; sólido depois de rolar. */
  solido: boolean
}>()
</script>

<template>
  <header :class="{ solido, 'sobre-escuro': !solido }">
    <LogoMare :nome="marca" :rotulo="rotuloInicio" />
    <nav>
      <RouterLink
        v-for="item in navegacao"
        :key="item.destino"
        class="link"
        :to="rotaDoDestino(item.destino)"
      >
        {{ item.texto }}
      </RouterLink>
      <BotaoWhatsApp :texto="textoWhatsApp" :href="linkWhatsApp" variante="compacto" posicao="cabecalho" />
    </nav>
  </header>
</template>

<style scoped>
header {
  /* Fica parado durante a troca de página (lib/transicaoPagina.ts). */
  view-transition-name: cabecalho;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 40;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: calc(10px + env(safe-area-inset-top, 0px)) var(--gr) 10px var(--g);
  color: #fff;
  transition:
    background 0.3s,
    color 0.3s;
}

/* Véu escuro no topo: garante contraste do texto branco sobre qualquer foto do herói
   (e o leitor de acessibilidade passa a enxergar um fundo escuro). */
header.sobre-escuro {
  background: linear-gradient(to bottom, rgb(10 37 48 / 0.55), rgb(10 37 48 / 0));
}

/* Fundo quase opaco em vez de backdrop-filter: o desfoque sobre a página rolando
   pesa na GPU de celulares mais fracos. */
header.solido {
  background: color-mix(in srgb, var(--color-espuma) 96%, transparent);
  color: var(--color-fundo);
}

nav {
  display: flex;
  gap: 24px;
  align-items: center;
}

.link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  text-decoration: none;
  font-weight: 500;
  font-size: 17px;
}

@media (max-width: 720px) {
  .link {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  header {
    transition: none;
  }
}
</style>
