<script setup lang="ts">
import { useEventListener, usePreferredReducedMotion, useWindowSize } from '@vueuse/core'
import { computed, defineAsyncComponent, ref, watch } from 'vue'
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
import { PARADAS, telaEfetiva, usarViajante, type Lado, type TelaViajante } from '../lib/viajante'

// Só baixa no desktop sem "reduzir movimento"; junto vem o GSAP (import dinâmico no useViajante).
const CelularViajante = defineAsyncComponent(() => import('../components/CelularViajante.vue'))

const movimento = usePreferredReducedMotion()
const reduzirMovimento = computed(() => movimento.value === 'reduce')

const ativo = ref(config.segmentos[0].slug)
const ocupado = ref(false)
const segmento = computed(() => config.segmentos.find((s) => s.slug === ativo.value) ?? config.segmentos[0])
const modelo = computed(() => segmento.value.modeloExemplo)

// Durante a troca, novos cliques são ignorados para as pílulas baterem com o celular.
function escolher(slug: string) {
  if (!ocupado.value) ativo.value = slug
}

const trabalhos = listaNoAr(config)
const link = useLinkWhatsApp()

// A busca só começa quando a âncora vazia chega perto da tela; sem dados, a seção some.
const ancoraInstagram = ref<HTMLElement | null>(null)
const { dados: dadosInstagram } = useInstagram(ancoraInstagram, config.instagram.endpoint)
/** O celular avisou que todas as imagens do perfil falharam: a parada fica como sem dados. */
const instagramSemImagens = ref(false)
const temInstagram = computed(() => dadosInstagram.value !== null && !instagramSemImagens.value)

// ---- Celular viajante (desktop, sem "reduzir movimento") ----
// Abaixo de 1024px ou com "reduzir movimento" nada viaja: as seções ficam em blocos.
const { width: largura } = useWindowSize()
const ativoViajante = computed(() => usarViajante(largura.value, reduzirMovimento.value))

const hero = ref<InstanceType<typeof HeroMare> | null>(null)
const blocoInstagram = ref<HTMLElement | null>(null)

/** Seção em que o celular parou ("hero" quando ele volta para o aparelho do hero). */
const paradaAtual = ref<string | null>(null)
/** Tela escolhida por hover ou foco (Canais, No ar); vale só dentro da própria seção. */
const forcada = ref<TelaViajante | null>(null)
/** Momento da conversa na seção de passos, conforme a rolagem. */
const passoConversa = ref(0)
const itensPainel = ref<[string, number][]>(config.painelDemo.itens)

const paradaDe = (secao: string | null) => PARADAS.find((p) => p.secao === secao)

/** Slug vazio da parada: o modelo do segmento ativo e o primeiro trabalho da lista. */
function preencher(tela: TelaViajante | null): TelaViajante | null {
  if (tela?.tipo === 'modelo' && !tela.slug) return { tipo: 'modelo', slug: ativo.value }
  if (tela?.tipo === 'trabalho' && !tela.slug) return { tipo: 'trabalho', slug: trabalhos[0]?.slug ?? '' }
  return tela
}

const telaViajante = computed<TelaViajante | null>(() => {
  const parada = paradaDe(paradaAtual.value)
  if (!parada) return null
  const { tela } = telaEfetiva(parada, forcada.value, temInstagram.value)
  if (parada.secao === 'passos' && tela?.tipo === 'conversa') return { tipo: 'conversa', passo: passoConversa.value }
  return preencher(tela)
})

function ladoDe(secao: string): Lado {
  const parada = paradaDe(secao)
  return parada ? telaEfetiva(parada, null, temInstagram.value).lado : 'fora'
}

const IDS = ['hero', 'provas', 'precos', 'no-ar', 'painel', 'passos', 'quem', 'perguntas', 'contato']

function secoes(): HTMLElement[] {
  const els = IDS.map((id) => document.getElementById(id))
  if (blocoInstagram.value) els.push(blocoInstagram.value)
  return els.filter((el): el is HTMLElement => el !== null)
}

function aoParar(secao: string) {
  forcada.value = null
  paradaAtual.value = secao
}

const retanguloHero = () => hero.value?.retanguloCelular?.() ?? null

/** O aparelho do hero some enquanto o viajante está em cena e volta ao subir para o hero. */
const celularHeroOculto = computed(
  () => ativoViajante.value && paradaAtual.value !== null && paradaAtual.value !== 'hero',
)

watch(ativoViajante, (ligado) => {
  if (ligado) return
  paradaAtual.value = null
  forcada.value = null
})

function focarPlano(indice: number | null) {
  if (paradaAtual.value !== 'precos') return
  forcada.value = indice === null ? null : { tipo: 'plano', indice }
}

function focarTrabalho(slug: string | null) {
  if (paradaAtual.value !== 'no-ar') return
  forcada.value = slug === null ? null : { tipo: 'trabalho', slug }
}

const planoAtivo = computed(() =>
  ativoViajante.value && forcada.value?.tipo === 'plano' ? forcada.value.indice : null,
)

// Passos: a conversa avança conforme a seção atravessa a tela (um momento por passo).
useEventListener(
  window,
  'scroll',
  () => {
    if (!ativoViajante.value || paradaAtual.value !== 'passos') return
    const el = document.getElementById('passos')
    if (!el) return
    // Mesmo percurso do trigger da parada: do topo no meio da tela até o fim no meio da tela.
    const caixa = el.getBoundingClientRect()
    const progresso = (window.innerHeight / 2 - caixa.top) / Math.max(caixa.height, 1)
    passoConversa.value = Math.min(3, Math.max(0, Math.floor(progresso * 4)))
  },
  { passive: true },
)
</script>

<template>
  <div class="home" :class="{ viajando: ativoViajante }">
    <HeroMare
      ref="hero"
      :hero="config.hero"
      :seletor="config.seletor"
      :segmentos="config.segmentos"
      :ativo="ativo"
      :modelo="modelo"
      :ocupado="ocupado"
      :link-whats-app="link"
      :rotulo-exemplo="config.interface.modeloExemplo"
      :reduzir-movimento="reduzirMovimento"
      :celular-oculto="celularHeroOculto"
      @escolher="escolher"
      @ocupado="ocupado = $event"
    />
    <FaixaProvas :provas="config.provas" />
    <SecaoCanais
      :planos="config.planos"
      :ativo="planoAtivo"
      :numero-whats-app="config.whatsapp.numero"
      @focar="focarPlano"
    />
    <SecaoNoAr :trabalhos="trabalhos" :textos="config.noAr" @focar="focarTrabalho" />
    <DemoPainel :painel="config.painelDemo" :sem-site="ativoViajante" @itens="itensPainel = $event" />
    <PassosComoFunciona :passos="config.passos" />
    <SecaoQuemFaz :equipe="config.equipe" />
    <div ref="blocoInstagram" data-parada="instagram">
      <div ref="ancoraInstagram" aria-hidden="true"></div>
      <SecaoInstagram :textos="config.instagram" :dados="dadosInstagram" :modo="ativoViajante ? 'texto' : 'faixa'" />
    </div>
    <PerguntasFrequentes :perguntas="config.perguntas" />
    <ChamadaFinal :chamada="config.chamadaFinal" :link-whats-app="link" />

    <CelularViajante
      v-if="ativoViajante"
      :tela="telaViajante"
      :segmento="segmento"
      :segmentos="config.segmentos"
      :trabalhos="trabalhos"
      :painel="config.painelDemo"
      :itens-painel="itensPainel"
      :instagram="dadosInstagram"
      :textos="config.viajante"
      :textos-instagram="config.instagram"
      :rotulo-exemplo="config.interface.modeloExemplo"
      :reduzir-movimento="reduzirMovimento"
      :secoes="secoes"
      :lado-de="ladoDe"
      :retangulo-hero="retanguloHero"
      @parar="aoParar"
      @instagram-vazio="instagramSemImagens = true"
    />
  </div>
</template>

<style scoped>
/* Com o celular viajante, cada seção abre uma raia do lado em que ele para.
   Só padding no .conteudo (sem pin, sem mudar a ordem): as âncoras continuam certas.
   A raia = largura do aparelho (a mesma conta de CelularViajante) + respiro. */
.viajando {
  --raia: calc(min(560px, calc(100vh - 136px)) * 9 / 19 + clamp(48px, 5vw, 88px));
  /* Distância da borda da janela até a borda do .conteudo (bate com o `right` da camada). */
  --borda: max(5vw, calc((100vw - 1240px) / 2));
}

/* Raia à direita: provas, canais, passos, Instagram. */
.viajando :deep(:is(#provas, #precos, #passos, #instagram) > .conteudo) {
  padding-right: var(--raia);
}

/* Raia à esquerda: No ar e o painel (o celular é o site da demo). */
.viajando :deep(:is(#no-ar, #painel) > .conteudo) {
  padding-left: var(--raia);
}

/* A chamada final tem a frase gigante fora do .conteudo: a raia vai na própria seção. */
.viajando :deep(#contato) {
  padding-right: calc(var(--borda) + var(--raia));
}
</style>
