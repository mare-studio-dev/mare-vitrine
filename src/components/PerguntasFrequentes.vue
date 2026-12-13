<script setup lang="ts">
import type { Pergunta } from '../tipos'

defineProps<{ perguntas: { titulo: string; itens: Pergunta[] } }>()
</script>

<template>
  <section id="perguntas" class="faixa perguntas">
    <div class="conteudo">
      <h2>{{ perguntas.titulo }}</h2>
      <div class="faq">
        <details v-for="item in perguntas.itens" :key="item.pergunta">
          <summary>{{ item.pergunta }}</summary>
          <p>{{ item.resposta }}</p>
        </details>
      </div>
    </div>
  </section>
</template>

<style scoped>
.perguntas {
  padding-top: 0;
}

.faq {
  max-width: 760px;
  margin-top: 32px;
}

details {
  border-top: 1px solid var(--color-linha);
}

summary {
  cursor: pointer;
  font-weight: 600;
  font-size: clamp(19px, 1.8vw, 22px);
  padding: 20px 0;
  list-style: none;
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

summary::-webkit-details-marker {
  display: none;
}

summary::after {
  content: "+";
  font-size: 24px;
  line-height: 1;
  color: var(--color-mare);
}

details[open] summary::after {
  content: "–";
}

details p {
  padding-bottom: 16px;
  max-width: 62ch;
}
</style>
