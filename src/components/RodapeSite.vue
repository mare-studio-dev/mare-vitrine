<script setup lang="ts">
import LogoMare from './LogoMare.vue'

defineProps<{ marca: string; cidade: string; rotuloInicio: string; linkWhatsApp: string; textoWhatsApp: string }>()
</script>

<template>
  <footer class="sobre-escuro">
    <div class="linha">
      <LogoMare class="logo-rodape" :nome="marca" :rotulo="rotuloInicio" />
      <span>{{ cidade }}</span>
      <a :href="linkWhatsApp" target="_blank" rel="noopener" data-origem="rodape">{{ textoWhatsApp }}</a>
    </div>
  </footer>
</template>

<style scoped>
footer {
  background: var(--color-fundo);
  color: #cfe0de;
  font-size: 17px;
  padding: 36px var(--gr) 36px var(--g);
}

.linha {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 28px;
  justify-content: space-between;
  max-width: 1240px;
  margin: 0 auto;
}

.logo-rodape {
  color: #fff;
  font-size: 20px;
}

a {
  color: #fff;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}

/* A barra fixa do WhatsApp não cobre o rodapé. */
@media (max-width: 720px) {
  footer {
    padding-bottom: 100px;
  }
}
</style>
