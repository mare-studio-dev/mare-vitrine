<script setup lang="ts">
import type { Caso, Pessoa, Projeto } from '../tipos'
import CardPessoa from './CardPessoa.vue'
import CasoDestaque from './CasoDestaque.vue'
import ListaProjetos from './ListaProjetos.vue'

defineProps<{
  equipe: { titulo: string; subtitulo: string; pessoas: Pessoa[] }
  tituloProjetos: string
  casos: Caso[]
  projetos: Projeto[]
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
      <h2 class="titulo-projetos">{{ tituloProjetos }}</h2>
      <CasoDestaque v-for="(caso, i) in casos" :key="caso.nome" :caso="caso" :invertido="i % 2 === 1" />
      <ListaProjetos :projetos="projetos" />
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

.titulo-projetos {
  margin-top: 96px;
}

@media (min-width: 900px) {
  .time {
    max-width: 820px;
  }
}
</style>
