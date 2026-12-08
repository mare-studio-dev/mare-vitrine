<script setup lang="ts">
import { computed } from 'vue'
import IconeWhatsApp from './IconeWhatsApp.vue'

const props = withDefaults(
  defineProps<{
    texto: string
    href: string
    variante?: 'destaque' | 'contorno' | 'compacto'
    /** Onde o botão está (hero, cabecalho, barra...). Vai para o analytics, não para a mensagem. */
    posicao?: string
  }>(),
  { variante: 'destaque', posicao: undefined },
)

const classes = computed(() => ({
  btn: true,
  'btn-wa': props.variante !== 'contorno',
  'btn-compacto': props.variante === 'compacto',
}))
</script>

<template>
  <a :class="classes" :href="href" target="_blank" rel="noopener" :data-origem="posicao">
    <IconeWhatsApp />{{ texto }}
  </a>
</template>
