<script setup lang="ts">
import type { Imagem } from '../tipos'
import BotaoWhatsApp from './BotaoWhatsApp.vue'

defineProps<{
  chamada: { titulo: string; texto: string; botao: string; foto: Imagem }
  linkWhatsApp: string
}>()
</script>

<template>
  <section class="fim sobre-escuro">
    <div class="foto">
      <img :src="chamada.foto.src" :alt="chamada.foto.alt" loading="lazy" decoding="async" />
    </div>
    <div class="conteudo">
      <h2>{{ chamada.titulo }}</h2>
      <p>{{ chamada.texto }}</p>
      <BotaoWhatsApp :texto="chamada.botao" :href="linkWhatsApp" posicao="chamada-final" />
    </div>
  </section>
</template>

<style scoped>
.fim {
  position: relative;
  color: #fff;
  min-height: 80svh;
  display: flex;
  align-items: flex-end;
  padding-left: var(--g);
  padding-right: var(--gr);
  padding-block: clamp(56px, 8vw, 120px);
}

.foto {
  position: absolute;
  inset: 0;
  background: var(--color-babitonga);
}

.foto img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.foto::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(#0a253020, #0a2530dd);
}

.conteudo {
  position: relative;
  z-index: 2;
  width: 100%;
}

p {
  margin: 18px 0 28px;
  max-width: 44ch;
}
</style>
