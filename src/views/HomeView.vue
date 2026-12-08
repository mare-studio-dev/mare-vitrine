<script setup lang="ts">
import { computed, ref } from 'vue'
import HeroMare from '../components/HeroMare.vue'
import { useMare } from '../composables/useMare'
import { config } from '../config'
import { linkWhatsApp } from '../lib/whatsapp'

const heroRef = ref<HTMLElement | null>(null)
const { p, sx, reduzirMovimento } = useMare(heroRef)

const ativo = ref(config.segmentos[0].slug)
const ocupado = ref(false)
const modelo = computed(
  () => (config.segmentos.find((s) => s.slug === ativo.value) ?? config.segmentos[0]).modeloExemplo,
)

// Durante a troca, novos cliques são ignorados para as pílulas baterem com o celular.
function escolher(slug: string) {
  if (!ocupado.value) ativo.value = slug
}

const link = linkWhatsApp(config.whatsapp.numero, config.whatsapp.mensagemPadrao)
</script>

<template>
  <div ref="heroRef">
    <HeroMare
      :hero="config.hero"
      :seletor="config.seletor"
      :segmentos="config.segmentos"
      :ativo="ativo"
      :modelo="modelo"
      :ocupado="ocupado"
      :link-whats-app="link"
      :rotulo-exemplo="config.interface.modeloExemplo"
      :p="p"
      :sx="sx"
      :reduzir-movimento="reduzirMovimento"
      @escolher="escolher"
      @ocupado="ocupado = $event"
    />
  </div>
</template>
