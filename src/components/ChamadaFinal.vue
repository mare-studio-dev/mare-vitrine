<script setup lang="ts">
import BotaoWhatsApp from './BotaoWhatsApp.vue'

defineProps<{
  chamada: { grande: string; titulo: string; texto: string; botao: string }
  linkWhatsApp: string
}>()
</script>

<template>
  <section id="contato" class="fim sobre-escuro">
    <h2 class="grande">{{ chamada.grande }}</h2>
    <div class="conteudo">
      <p class="titulo">{{ chamada.titulo }}</p>
      <p>{{ chamada.texto }}</p>
      <BotaoWhatsApp :texto="chamada.botao" :href="linkWhatsApp" posicao="chamada-final" />
    </div>
  </section>
</template>

<style scoped>
.fim {
  background: #0a2530;
  color: #fff;
  min-height: 80svh;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: clamp(32px, 5vw, 64px);
  padding-left: var(--g);
  padding-right: var(--gr);
  padding-block: clamp(56px, 8vw, 120px);
}

.grande {
  margin: 0;
  font-size: clamp(56px, 11vw, 168px);
  font-weight: 700;
  font-stretch: 85%;
  line-height: 0.95;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

.titulo {
  margin: 0;
  font-size: clamp(20px, 2vw, 28px);
  font-weight: 600;
}

p {
  margin: 12px 0 28px;
  max-width: 44ch;
}

.titulo + p {
  margin-top: 12px;
}
</style>
