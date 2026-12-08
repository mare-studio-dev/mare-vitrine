<script setup lang="ts">
import { RouterLink } from 'vue-router'

defineProps<{ nome: string; rotulo: string }>()
</script>

<template>
  <RouterLink class="logo" to="/" :aria-label="rotulo">
    <svg viewBox="0 0 30 20" aria-hidden="true">
      <path
        d="M1 13c4-6 7-6 10 0s6 6 9 0 6-6 9 0"
        fill="none"
        stroke="#F2B705"
        stroke-width="3.2"
        stroke-linecap="round"
      />
    </svg>
    {{ nome }}
  </RouterLink>
</template>

<style scoped>
.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  font: 800 22px var(--font-titulo);
  letter-spacing: -0.02em;
  text-decoration: none;
}

.logo svg {
  width: 30px;
  height: 20px;
}
</style>
