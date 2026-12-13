<script setup lang="ts">
import { rotaDoDestino } from '../lib/navegacao'
import type { LinkNavegacao } from '../tipos'

defineProps<{ provas: { texto: string; link: LinkNavegacao; final: string } }>()
</script>

<template>
  <section id="provas" class="faixa escura provas">
    <div class="conteudo">
      <p class="proof">
        {{ provas.texto }}<RouterLink :to="rotaDoDestino(provas.link.destino)">{{ provas.link.texto }}</RouterLink>{{ provas.final }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.provas {
  padding-block: clamp(44px, 6vw, 80px);
}

/* Uma frase só, sem grade de números. */
.proof {
  font: 600 clamp(22px, 2.6vw, 34px) / 1.3 var(--font-titulo);
  font-stretch: 90%;
  letter-spacing: -0.01em;
  max-width: 34ch;
}

.proof a {
  color: var(--color-boia);
  text-underline-offset: 4px;
}
</style>
