<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** Segmentos (ou qualquer opção com slug e nome, como "Todos" no filtro de /modelos). */
    segmentos: { slug: string; nome: string }[]
    ativo: string
    rotulo: string
    bloqueado?: boolean
    /** "foto": pílulas claras sobre a foto do hero; "claro": sobre o fundo Espuma. */
    tema?: 'foto' | 'claro'
  }>(),
  { bloqueado: false, tema: 'foto' },
)

const emit = defineEmits<{ escolher: [slug: string] }>()

function escolher(slug: string) {
  if (props.bloqueado || slug === props.ativo) return
  emit('escolher', slug)
}
</script>

<template>
  <div class="pills" :class="`tema-${tema}`" role="group" :aria-label="rotulo">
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
  /* Sem backdrop-filter: o desfoque sobre a foto em movimento pesa em celulares mais fracos. */
  background: #0a253080;
  color: #fff;
  cursor: pointer;
  min-height: 44px;
  /* Pílula curta fica numa linha só (vai inteira para a linha de baixo); um nome longo
     demais quebra dentro da própria pílula em vez de vazar do seletor. */
  max-width: 100%;
  line-height: 1.2;
  text-wrap: balance;
}

.tema-claro .pill {
  border-color: var(--color-babitonga);
  background: transparent;
  color: var(--color-babitonga);
}

.pill[aria-pressed="true"],
.tema-claro .pill[aria-pressed="true"] {
  background: var(--color-boia);
  color: var(--color-fundo);
  border-color: var(--color-boia);
}

/* No celular, as pílulas ficam numa grade de duas colunas: todas visíveis, sem rolagem lateral. */
@media (max-width: 600px) {
  .pills {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .pill {
    font-size: 16px;
    padding: 8px 12px;
  }
}
</style>
