<script setup lang="ts">
// Onda da maré em SVG. Quando `animada`, desliza devagar (14 s, em loop):
// é a única coisa do site que se mexe sozinha. Com reduced motion, fica parada.
withDefaults(defineProps<{ animada?: boolean; cor?: string; altura?: number }>(), {
  animada: false,
  cor: 'var(--color-mare)',
  altura: 16,
})
</script>

<template>
  <div class="linha-mare" :style="{ height: `${altura}px` }" aria-hidden="true">
    <svg :class="{ animada }" viewBox="0 0 200 16" preserveAspectRatio="none">
      <path
        d="M0 8 Q12.5 0 25 8 T50 8 T75 8 T100 8 T125 8 T150 8 T175 8 T200 8 V16 H0Z"
        :fill="cor"
      />
    </svg>
  </div>
</template>

<style scoped>
.linha-mare {
  overflow: hidden;
}

svg {
  display: block;
  width: 200%;
  height: 100%;
}

.animada {
  animation: deslizar 14s linear infinite;
}

@keyframes deslizar {
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .animada {
    animation: none;
  }
}
</style>
