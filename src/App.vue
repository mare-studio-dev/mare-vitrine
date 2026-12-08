<script setup lang="ts">
import { computed, provide } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import BarraWhatsAppCelular from './components/BarraWhatsAppCelular.vue'
import CabecalhoSite from './components/CabecalhoSite.vue'
import RodapeSite from './components/RodapeSite.vue'
import { useLinkWhatsApp } from './composables/useLinkWhatsApp'
import { CHAVE_ROLAGEM, criarEstadoRolagem } from './composables/useMare'
import { config } from './config'

const rolagem = criarEstadoRolagem()
provide(CHAVE_ROLAGEM, rolagem)

// Só a home tem a foto do hero atrás do cabeçalho; nas outras páginas ele já nasce sólido
// e a barra do WhatsApp já aparece.
const rota = useRoute()
const naHome = computed(() => rota.name === 'home')
const cabecalhoSolido = computed(() => !naHome.value || rolagem.cabecalhoSolido)
const barraVisivel = computed(() => !naHome.value || rolagem.barraVisivel)

const link = useLinkWhatsApp()
</script>

<template>
  <CabecalhoSite
    :marca="config.marca.nome"
    :navegacao="config.navegacao"
    :link-whats-app="link"
    :texto-whats-app="config.interface.botaoWhatsAppCurto"
    :rotulo-inicio="config.interface.rotuloInicio"
    :solido="cabecalhoSolido"
  />
  <main>
    <RouterView />
  </main>
  <RodapeSite
    :marca="config.marca.nome"
    :cidade="config.marca.cidade"
    :rotulo-inicio="config.interface.rotuloInicio"
    :link-whats-app="link"
    :texto-whats-app="config.rodape.textoWhatsApp"
  />
  <BarraWhatsAppCelular :link-whats-app="link" :texto="config.interface.botaoWhatsApp" :visivel="barraVisivel" />
</template>
