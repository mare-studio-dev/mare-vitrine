<script setup lang="ts">
import { useIntersectionObserver, usePreferredReducedMotion } from '@vueuse/core'
import { ref } from 'vue'

// Prévia curta da demonstração: só baixa e toca quando aparece na tela.
// Com reduced motion, fica parada no primeiro quadro.
defineProps<{ src: string }>()

const video = ref<HTMLVideoElement | null>(null)
const movimento = usePreferredReducedMotion()

useIntersectionObserver(video, ([entrada]) => {
  const v = video.value
  if (!v || movimento.value === 'reduce') return
  if (entrada?.isIntersecting) v.play().catch(() => {})
  else v.pause()
})
</script>

<template>
  <video ref="video" :src="src" preload="none" muted loop playsinline aria-hidden="true" />
</template>

<style scoped>
video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
