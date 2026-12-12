<script setup lang="ts">
import BotaoWhatsApp from './BotaoWhatsApp.vue'

defineProps<{ linkWhatsApp: string; texto: string; visivel: boolean }>()
</script>

<template>
  <div class="barra bg-babitonga" :class="{ fora: !visivel }" :inert="!visivel">
    <BotaoWhatsApp :texto="texto" :href="linkWhatsApp" posicao="barra" />
  </div>
</template>

<style scoped>
.barra {
  view-transition-name: barra-whatsapp;
  display: none;
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  padding: 8px var(--gr) calc(8px + env(safe-area-inset-bottom, 0px)) var(--g);
  transition: transform 0.3s;
}

/* Mais baixa que os botões do conteúdo: a barra acompanha a página inteira. */
.barra :deep(.btn) {
  width: 100%;
  min-height: 48px;
  font-size: 17px;
}

/* Só no celular; escondida até meia tela de rolagem. */
@media (max-width: 720px) {
  .barra {
    display: block;
  }

  .barra.fora {
    transform: translateY(110%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .barra {
    transition: none;
  }
}
</style>
