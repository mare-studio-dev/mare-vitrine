<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core'
import { computed, ref } from 'vue'
import ChamadaFinal from '../components/ChamadaFinal.vue'
import DemoPainel from '../components/DemoPainel.vue'
import FaixaProvas from '../components/FaixaProvas.vue'
import HeroMare from '../components/HeroMare.vue'
import PassosComoFunciona from '../components/PassosComoFunciona.vue'
import PerguntasFrequentes from '../components/PerguntasFrequentes.vue'
import SecaoCanais from '../components/SecaoCanais.vue'
import SecaoInstagram from '../components/SecaoInstagram.vue'
import SecaoNoAr from '../components/SecaoNoAr.vue'
import SecaoQuemFaz from '../components/SecaoQuemFaz.vue'
import { useInstagram } from '../composables/useInstagram'
import { useLinkWhatsApp } from '../composables/useLinkWhatsApp'
import { config } from '../config'
import { listaNoAr } from '../lib/noAr'

const movimento = usePreferredReducedMotion()
const reduzirMovimento = computed(() => movimento.value === 'reduce')

const ativo = ref(config.segmentos[0].slug)
const ocupado = ref(false)
const modelo = computed(
  () => (config.segmentos.find((s) => s.slug === ativo.value) ?? config.segmentos[0]).modeloExemplo,
)

// Durante a troca, novos cliques são ignorados para as pílulas baterem com o celular.
function escolher(slug: string) {
  if (!ocupado.value) ativo.value = slug
}

const trabalhos = listaNoAr(config)
const link = useLinkWhatsApp()

// A busca só começa quando a âncora vazia chega perto da tela; sem dados, a seção some.
const ancoraInstagram = ref<HTMLElement | null>(null)
const { dados: dadosInstagram } = useInstagram(ancoraInstagram, config.instagram.endpoint)
</script>

<template>
  <HeroMare
    :hero="config.hero"
    :seletor="config.seletor"
    :segmentos="config.segmentos"
    :ativo="ativo"
    :modelo="modelo"
    :ocupado="ocupado"
    :link-whats-app="link"
    :rotulo-exemplo="config.interface.modeloExemplo"
    :reduzir-movimento="reduzirMovimento"
    @escolher="escolher"
    @ocupado="ocupado = $event"
  />
  <FaixaProvas :provas="config.provas" />
  <SecaoCanais :planos="config.planos" :ativo="null" :numero-whats-app="config.whatsapp.numero" />
  <SecaoNoAr :trabalhos="trabalhos" :textos="config.noAr" />
  <DemoPainel :painel="config.painelDemo" />
  <PassosComoFunciona :passos="config.passos" />
  <SecaoQuemFaz :equipe="config.equipe" />
  <div ref="ancoraInstagram" aria-hidden="true"></div>
  <SecaoInstagram :textos="config.instagram" :dados="dadosInstagram" modo="faixa" />
  <PerguntasFrequentes :perguntas="config.perguntas" />
  <ChamadaFinal :chamada="config.chamadaFinal" :link-whats-app="link" />
</template>
