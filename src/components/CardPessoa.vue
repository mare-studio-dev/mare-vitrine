<script setup lang="ts">
import type { Pessoa } from '../tipos'

defineProps<{ pessoa: Pessoa }>()
</script>

<template>
  <div class="pessoa">
    <img :src="pessoa.foto.src" :alt="pessoa.foto.alt" loading="lazy" decoding="async" />
    <h3>{{ pessoa.nome }}</h3>
    <p>{{ pessoa.texto }}</p>
    <a class="pf" :href="pessoa.portfolio.url" target="_blank" rel="noopener">{{ pessoa.portfolio.texto }}</a>
  </div>
</template>

<style scoped>
img {
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  border-radius: 20px;
  background: var(--color-linha);
  display: block;
}

h3 {
  margin-top: 16px;
}

p {
  font-size: 18px;
  margin-top: 6px;
}

.pf {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-top: 4px;
  color: var(--color-mare-texto);
  font-weight: 600;
  text-underline-offset: 3px;
}
</style>
