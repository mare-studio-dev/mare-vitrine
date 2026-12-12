<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import type { LinkNavegacao, Segmento } from '../tipos'
import CardModelo from './CardModelo.vue'

const props = defineProps<{
  modelos: {
    titulo: string
    subtitulo: string
    rotuloLista: string
    verNoCelular: string
    verPagina: string
    verTodos: LinkNavegacao
  }
  segmentos: Segmento[]
  rotuloExemplo: string
  rotuloAnterior: string
  rotuloProximo: string
  reduzirMovimento: boolean
}>()

const emit = defineEmits<{ 'ver-no-celular': [slug: string] }>()

const trilho = ref<HTMLElement | null>(null)
const GAP = 18

function passo(direcao: 1 | -1) {
  const t = trilho.value
  const card = t?.querySelector<HTMLElement>('.mc')
  if (!t || !card) return
  t.scrollBy({ left: direcao * (card.offsetWidth + GAP), behavior: props.reduzirMovimento ? 'instant' : 'smooth' })
}

function teclado(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') passo(1)
  if (e.key === 'ArrowLeft') passo(-1)
}
</script>

<template>
  <section id="modelos" class="faixa">
    <div class="conteudo">
      <div class="mhead">
        <div>
          <h2>{{ modelos.titulo }}</h2>
          <p class="lede">{{ modelos.subtitulo }}</p>
        </div>
        <div class="setas">
          <button type="button" :aria-label="rotuloAnterior" @click="passo(-1)">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
          <button type="button" :aria-label="rotuloProximo" @click="passo(1)">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
      </div>
      <div
        ref="trilho"
        class="trilho"
        tabindex="0"
        role="region"
        :aria-label="modelos.rotuloLista"
        @keydown="teclado"
      >
        <CardModelo
          v-for="s in segmentos"
          :key="s.slug"
          :segmento="s"
          :rotulo-exemplo="rotuloExemplo"
          :ver-no-celular="modelos.verNoCelular"
          :destino="`/modelos/${s.slug}`"
          :texto-destino="modelos.verPagina"
          @ver-no-celular="emit('ver-no-celular', $event)"
        />
      </div>
      <RouterLink class="ver-todos" :to="modelos.verTodos.destino">{{ modelos.verTodos.texto }}</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.ver-todos {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-top: 8px;
  color: var(--color-mare-texto);
  font-weight: 600;
}

.mhead {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 20px;
  flex-wrap: wrap;
}

.setas {
  display: flex;
  gap: 10px;
}

.setas button {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 1.5px solid var(--color-babitonga);
  background: transparent;
  color: var(--color-babitonga);
  cursor: pointer;
  display: grid;
  place-items: center;
}

.setas svg {
  width: 22px;
  height: 22px;
}

.trilho {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: min(86%, 400px);
  gap: 18px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  margin-top: 36px;
  padding: 4px 4px 8px;
  scrollbar-width: none;
}

.trilho::-webkit-scrollbar {
  display: none;
}
</style>
