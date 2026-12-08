<script setup lang="ts">
import { provide } from 'vue'
import { RouterView } from 'vue-router'
import BarraWhatsAppCelular from './components/BarraWhatsAppCelular.vue'
import CabecalhoSite from './components/CabecalhoSite.vue'
import { CHAVE_ROLAGEM, criarEstadoRolagem } from './composables/useMare'
import { config } from './config'
import { linkWhatsApp } from './lib/whatsapp'

const rolagem = criarEstadoRolagem()
provide(CHAVE_ROLAGEM, rolagem)

const link = linkWhatsApp(config.whatsapp.numero, config.whatsapp.mensagemPadrao)
</script>

<template>
  <CabecalhoSite
    :marca="config.marca.nome"
    :navegacao="config.navegacao"
    :link-whats-app="link"
    :texto-whats-app="config.interface.botaoWhatsAppCurto"
    :rotulo-inicio="config.interface.rotuloInicio"
    :solido="rolagem.cabecalhoSolido"
  />
  <main>
    <RouterView />
  </main>
  <BarraWhatsAppCelular :link-whats-app="link" :texto="config.interface.botaoWhatsApp" :visivel="rolagem.barraVisivel" />
</template>
