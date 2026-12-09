<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import CarrosselModelos from '../components/CarrosselModelos.vue'
import ChamadaFinal from '../components/ChamadaFinal.vue'
import DemoPainel from '../components/DemoPainel.vue'
import FaixaProvas from '../components/FaixaProvas.vue'
import HeroMare from '../components/HeroMare.vue'
import ListaPlanos from '../components/ListaPlanos.vue'
import PassosComoFunciona from '../components/PassosComoFunciona.vue'
import PerguntasFrequentes from '../components/PerguntasFrequentes.vue'
import SecaoQuemFaz from '../components/SecaoQuemFaz.vue'
import { useLinkWhatsApp } from '../composables/useLinkWhatsApp'
import { config } from '../config'

const heroRef = ref<HTMLElement | null>(null)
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

// "Ver no celular grande" pedido no meio de uma troca: guarda o pedido e aplica quando
// a troca termina (as pílulas ignoram cliques nessa hora, mas aqui a página já rolou).
const pendente = ref<string | null>(null)
watch(ocupado, (agora) => {
  if (agora || !pendente.value) return
  ativo.value = pendente.value
  pendente.value = null
})

// "Ver no celular grande": troca o modelo e rola até o fim do efeito do hero.
function verNoCelular(slug: string) {
  if (ocupado.value) pendente.value = slug
  else escolher(slug)
  const hero = heroRef.value
  if (!hero) return
  const topo = hero.getBoundingClientRect().top + window.scrollY
  window.scrollTo({
    top: topo + (hero.offsetHeight - window.innerHeight) * 0.6,
    behavior: reduzirMovimento.value ? 'instant' : 'smooth',
  })
}

const link = useLinkWhatsApp()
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
      :reduzir-movimento="reduzirMovimento"
      @escolher="escolher"
      @ocupado="ocupado = $event"
    />
  </div>
  <FaixaProvas :provas="config.provas" />
  <CarrosselModelos
    :modelos="config.modelos"
    :segmentos="config.segmentos"
    :rotulo-exemplo="config.interface.modeloExemplo"
    :rotulo-anterior="config.interface.modeloAnterior"
    :rotulo-proximo="config.interface.proximoModelo"
    :reduzir-movimento="reduzirMovimento"
    @ver-no-celular="verNoCelular"
  />
  <ListaPlanos :planos="config.planos" />
  <DemoPainel :painel="config.painelDemo" />
  <PassosComoFunciona :passos="config.passos" />
  <SecaoQuemFaz
    :equipe="config.equipe"
    :titulo-projetos="config.projetosSecao.titulo"
    :casos="config.casos"
    :projetos="config.projetos"
  />
  <PerguntasFrequentes :perguntas="config.perguntas" />
  <ChamadaFinal :chamada="config.chamadaFinal" :link-whats-app="link" />
</template>
