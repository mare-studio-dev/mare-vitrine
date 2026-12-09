<script setup lang="ts">
import { computed, ref } from 'vue'
import CardModelo from '../components/CardModelo.vue'
import SeletorSegmento from '../components/SeletorSegmento.vue'
import { config } from '../config'

const TODOS = 'todos'
const filtro = ref(TODOS)
const opcoes = [{ slug: TODOS, nome: config.paginaModelos.todos }, ...config.segmentos]
const visiveis = computed(() =>
  filtro.value === TODOS ? config.segmentos : config.segmentos.filter((s) => s.slug === filtro.value),
)
// Leitor de tela ouve só a contagem ao filtrar, não os cards inteiros de novo.
const contagem = computed(() => {
  const n = visiveis.value.length
  const { contagemUm, contagemVarios } = config.paginaModelos
  return n === 1 ? contagemUm : contagemVarios.replace('{n}', String(n))
})
</script>

<template>
  <section class="faixa pagina">
    <div class="conteudo">
      <h1>{{ config.paginaModelos.titulo }}</h1>
      <p class="lede">{{ config.paginaModelos.subtitulo }}</p>
      <SeletorSegmento
        class="filtro"
        tema="claro"
        :segmentos="opcoes"
        :ativo="filtro"
        :rotulo="config.paginaModelos.rotuloFiltro"
        @escolher="filtro = $event"
      />
      <p class="sr-only" role="status">{{ contagem }}</p>
      <div class="grade">
        <CardModelo
          v-for="s in visiveis"
          :key="s.slug"
          :segmento="s"
          :nivel-titulo="2"
          :rotulo-exemplo="config.interface.modeloExemplo"
          :destino="`/modelos/${s.slug}`"
          :texto-destino="config.paginaModelos.verPagina"
          :texto-ao-vivo="config.paginaModelos.verAoVivo"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Espaço para o cabeçalho fixo. */
.pagina {
  padding-top: calc(clamp(56px, 8vw, 120px) + 64px);
}

h1 {
  font-size: clamp(44px, 6vw, 76px);
  max-width: 16ch;
}

.filtro {
  margin-top: 32px;
}

.grade {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
  gap: 40px 24px;
  margin-top: 40px;
}
</style>
