<script setup lang="ts">
// Página provisória de amostras dos tokens; o hero entra na tarefa 5.
const cores = ['babitonga', 'mare', 'espuma', 'boia', 'fundo', 'linha']
</script>

<template>
  <section class="p-12">
    <h1>Maré Studio</h1>
    <p class="mt-4">Texto de teste em Instrument Sans.</p>
    <div class="mt-8 flex flex-wrap gap-4">
      <div v-for="cor in cores" :key="cor" class="grid gap-1 text-sm">
        <span class="block size-20 rounded-2xl border border-linha" :style="{ background: `var(--color-${cor})` }" />
        {{ cor }}
      </div>
    </div>
    <div class="mt-8 flex flex-wrap gap-3">
      <a class="btn btn-wa" href="#">Botão claro</a>
      <a class="btn" href="#">Contorno</a>
    </div>
  </section>
  <section class="bg-babitonga p-12 text-espuma">
    <h2>Fundo escuro</h2>
    <div class="mt-6 flex gap-3">
      <a class="btn btn-wa" href="#">Botão escuro</a>
      <a class="btn btn-compacto" href="#">Compacto</a>
    </div>
  </section>
</template>
