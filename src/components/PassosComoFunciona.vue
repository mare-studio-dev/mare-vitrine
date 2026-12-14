<script setup lang="ts">
import type { Passo } from '../tipos'

defineProps<{ passos: { titulo: string; subtitulo: string; itens: Passo[] } }>()
</script>

<template>
  <section id="passos" class="faixa escura">
    <div class="conteudo">
      <h2>{{ passos.titulo }}</h2>
      <p class="lede">{{ passos.subtitulo }}</p>
      <!-- Uma linha do tempo de verdade, marcada em dias. -->
      <ol class="steps">
        <li v-for="passo in passos.itens" :key="passo.titulo">
          <span class="n">{{ passo.quando }}</span>
          <h3>{{ passo.titulo }}</h3>
          <p>{{ passo.texto }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.steps {
  list-style: none;
  padding: 0;
  margin: 48px 0 0;
  display: grid;
  position: relative;
}

.steps li {
  display: grid;
  align-content: start;
  grid-template-columns: 7.5em minmax(0, 1fr);
  gap: 4px 24px;
  padding: 20px 0;
  border-top: 1px solid #ffffff30;
}

.n {
  font: 700 17px / 1.3 var(--font-texto);
  color: var(--color-boia);
  padding-top: 6px;
}

h3,
.steps p {
  grid-column: 2;
}

.steps p {
  max-width: 48ch;
  opacity: 0.9;
}

/* No desktop, quatro colunas sob uma linha de onda amarela. */
@media (min-width: 900px) {
  .steps {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0 28px;
  }

  .steps::before {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    top: 9px;
    height: 12px;
    background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 12'%3E%3Cpath d='M0 6q10-8 20 0t20 0' fill='none' stroke='%23F2B705' stroke-width='2'/%3E%3C/svg%3E")
      repeat-x 0 0 / 40px 12px;
  }

  .steps li {
    grid-template-columns: 1fr;
    border-top: 0;
    padding: 40px 0 0;
  }

  .n,
  h3,
  .steps p {
    grid-column: 1;
  }

  .n {
    padding-top: 0;
  }
}
</style>
