<script setup lang="ts">
import type { Projeto } from '../tipos'

defineProps<{ projetos: Projeto[] }>()
</script>

<template>
  <div class="duo">
    <article v-for="projeto in projetos" :key="projeto.nome">
      <img
        :src="projeto.imagem.src"
        :alt="projeto.imagem.alt"
        :width="projeto.imagem.largura"
        :height="projeto.imagem.altura"
        loading="lazy"
        decoding="async"
      />
      <h3>{{ projeto.nome }}</h3>
      <p>
        {{ projeto.descricao }}<template v-if="projeto.contexto">{{ " " }}<em>{{ projeto.contexto }}</em></template>
      </p>
    </article>
  </div>
</template>

<style scoped>
.duo {
  display: grid;
  gap: 48px 40px;
  margin-top: clamp(64px, 8vw, 112px);
}

img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 2.33 / 1;
  object-fit: cover;
  object-position: center;
  border-radius: 14px;
  border: 1px solid var(--color-linha);
  box-shadow: 0 30px 60px -36px #0a253066;
}

h3 {
  margin-top: 20px;
}

p {
  margin-top: 8px;
  max-width: 52ch;
}

em {
  font-style: normal;
  color: var(--color-mare-texto);
  font-weight: 600;
}

@media (min-width: 900px) {
  .duo {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
