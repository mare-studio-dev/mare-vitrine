<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { config } from '../config'

const textos = config.paginaNaoEncontrada
</script>

<template>
  <section class="faixa pagina">
    <div class="conteudo">
      <h1>{{ textos.titulo }}</h1>
      <p class="lede">{{ textos.texto }}</p>
      <p class="acoes">
        <RouterLink class="btn btn-wa" to="/">{{ textos.inicio }}</RouterLink>
        <RouterLink to="/modelos">{{ textos.modelos }}</RouterLink>
      </p>
    </div>
  </section>
</template>

<style scoped>
/* Espaço para o cabeçalho fixo. */
.pagina {
  padding-top: calc(clamp(56px, 8vw, 120px) + 64px);
  min-height: 85svh;
}

h1 {
  font-size: clamp(44px, 6vw, 76px);
  max-width: 16ch;
}

.acoes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 28px;
  margin-top: 32px;
}
</style>
