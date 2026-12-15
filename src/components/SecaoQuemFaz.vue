<script setup lang="ts">
import type { Pessoa } from '../tipos'
import CardPessoa from './CardPessoa.vue'

defineProps<{
  equipe: { titulo: string; subtitulo: string; pessoas: Pessoa[] }
}>()
</script>

<template>
  <section id="quem" class="faixa">
    <div class="conteudo">
      <h2>{{ equipe.titulo }}</h2>
      <p class="lede">{{ equipe.subtitulo }}</p>
      <div class="time">
        <CardPessoa v-for="pessoa in equipe.pessoas" :key="pessoa.nome" :pessoa="pessoa" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.time {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(14px, 3vw, 40px);
  margin-top: 44px;
}

@media (min-width: 900px) {
  .time {
    max-width: 820px;
  }
}
</style>
