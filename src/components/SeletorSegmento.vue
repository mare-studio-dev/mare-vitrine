<script setup lang="ts">
import type { Segmento } from '../tipos'

const props = defineProps<{
  segmentos: Segmento[]
  ativo: string
  rotulo: string
  bloqueado: boolean
}>()

const emit = defineEmits<{ escolher: [slug: string] }>()

function escolher(slug: string) {
  if (props.bloqueado || slug === props.ativo) return
  emit('escolher', slug)
}
</script>

<template>
  <div class="pills" role="group" :aria-label="rotulo">
    <button
      v-for="s in segmentos"
      :key="s.slug"
      type="button"
      class="pill"
      :aria-pressed="s.slug === ativo"
      @click="escolher(s.slug)"
    >
      {{ s.nome }}
    </button>
  </div>
</template>

<style scoped>
.pills {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.pill {
  font: 600 17px var(--font-texto);
  padding: 9px 16px;
  border-radius: 999px;
  border: 1.5px solid #ffffffb0;
  background: #0a253055;
  color: #fff;
  cursor: pointer;
  min-height: 44px;
  white-space: nowrap;
  backdrop-filter: blur(6px);
}

.pill[aria-pressed="true"] {
  background: var(--color-boia);
  color: var(--color-fundo);
  border-color: var(--color-boia);
}

/* No celular, as pílulas rolam na horizontal dentro do próprio contêiner. */
@media (max-width: 600px) {
  .pills {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
    /* Espaço para o anel de foco não ser cortado pelo overflow. */
    padding: 6px 16px 6px 6px;
    margin: -6px calc(-1 * var(--gr) - 12px) -6px -6px;
  }

  .pills::-webkit-scrollbar {
    display: none;
  }

  .pill {
    flex: none;
  }
}
</style>
