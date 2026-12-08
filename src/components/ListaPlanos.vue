<script setup lang="ts">
import type { Plano } from '../tipos'
import CardPlano from './CardPlano.vue'

defineProps<{ planos: { titulo: string; itens: Plano[]; extras: string } }>()
</script>

<template>
  <section id="precos" class="faixa escura">
    <div class="conteudo">
      <h2>{{ planos.titulo }}</h2>
      <div class="planos">
        <CardPlano v-for="plano in planos.itens" :key="plano.nome" :plano="plano" />
      </div>
      <p class="extras">{{ planos.extras }}</p>
    </div>
  </section>
</template>

<style scoped>
.planos {
  display: grid;
  margin-top: 48px;
  border-top: 1px solid #ffffff40;
}

.extras {
  margin-top: 32px;
  font-size: 18px;
  max-width: 64ch;
  opacity: 0.9;
}
</style>
