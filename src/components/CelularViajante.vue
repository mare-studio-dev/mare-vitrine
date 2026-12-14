<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useViajante } from '../composables/useViajante'
import type { RespostaInstagram } from '../lib/instagram'
import { formatarPreco } from '../lib/preco'
import type { Lado, TelaViajante } from '../lib/viajante'
import type { Imagem, Segmento, Trabalho, VitrineConfig } from '../tipos'
import LinhaMare from './LinhaMare.vue'
import TelaModelo from './TelaModelo.vue'
import TelaConversa from './telas/TelaConversa.vue'
import TelaPerfilInstagram from './telas/TelaPerfilInstagram.vue'
import TelaPlano from './telas/TelaPlano.vue'

// O celular que sai do hero e atravessa a home no desktop. A raiz é a camada fixa que o GSAP move
// (useViajante). A home carrega este componente com import() só quando ele existe (desktop, sem
// "reduzir movimento"), então nada do GSAP entra no bundle inicial.
const props = defineProps<{
  tela: TelaViajante | null
  /** Segmento escolhido no hero (modelo e telas de plano). */
  segmento: Segmento
  segmentos: Segmento[]
  trabalhos: Trabalho[]
  painel: { tituloSite: string; tituloPainel: string; foto: Imagem }
  /** Preços atuais do painel da demo (DemoPainel emite a cada mudança). */
  itensPainel: [string, number][]
  instagram: RespostaInstagram | null
  textos: VitrineConfig['viajante']
  textosInstagram: VitrineConfig['instagram']
  rotuloExemplo: string
  reduzirMovimento: boolean
  /** Elementos que viram paradas (id da seção ou data-parada). */
  secoes: () => HTMLElement[]
  /** Lado de cada parada (já sabendo se o Instagram tem dados). */
  ladoDe: (secao: string) => Lado
  /** Caixa do celular do hero, para a passagem sem salto. */
  retanguloHero: () => DOMRect | null
}>()

const emit = defineEmits<{
  parar: [secao: string]
  /** Todas as imagens do perfil falharam: a home trata como Instagram sem dados (parada fora). */
  'instagram-vazio': []
}>()

/** Quando a água cobre a tela e o conteúdo troca (mais curta que a do hero: troca por hover). */
const TEMPO_TROCA_MS = 420

const chave = (t: TelaViajante | null) => (t ? JSON.stringify(t) : '')

const exibida = shallowRef(props.tela)
const cobrindo = ref(false)
let pendente: TelaViajante | null = null
let timer = 0

watch(
  () => chave(props.tela),
  () => {
    const nova = props.tela
    // Sem tela, o aparelho só some (classe sem-tela) e guarda a última tela para o caminho de volta.
    if (!nova) return
    // A mesma tela que já está à mostra (ex.: descer de novo do hero para as provas) troca direto:
    // a água só cobre quando o conteúdo muda de verdade. Uma troca em curso é cancelada.
    if (props.reduzirMovimento || !exibida.value || chave(nova) === chave(exibida.value)) {
      window.clearTimeout(timer)
      timer = 0
      pendente = null
      cobrindo.value = false
      exibida.value = nova
      return
    }
    pendente = nova
    cobrindo.value = true
    if (timer) return
    timer = window.setTimeout(() => {
      timer = 0
      exibida.value = pendente
      cobrindo.value = false
    }, TEMPO_TROCA_MS)
  },
)

onBeforeUnmount(() => window.clearTimeout(timer))

const semTela = computed(() => props.tela === null)
/** Com o perfil do Instagram o aparelho deixa de ser inert: o mouse clica nos posts e rola a grade.
 *  Para teclado e leitor de tela ele segue decorativo (aria-hidden, links com tabindex -1): os posts
 *  acessíveis ficam na lista so-leitor da SecaoInstagram. No template, inert usa undefined para tirar o
 *  atributo: com false o Vue escreveria inert="false", que ainda é inert. */
const comLinks = computed(() => !semTela.value && exibida.value?.tipo === 'instagram' && !!props.instagram)

const segmentoDe = (slug: string) => props.segmentos.find((s) => s.slug === slug) ?? props.segmento

const trabalho = computed(() => {
  const t = exibida.value
  if (t?.tipo !== 'trabalho') return null
  return props.trabalhos.find((x) => x.slug === t.slug) ?? props.trabalhos[0] ?? null
})

const raiz = ref<HTMLElement | null>(null)
let ultimaParada: string | null = null

function aoParar(secao: string) {
  const anterior = ultimaParada
  ultimaParada = secao
  // Passagem: descendo do hero para as provas, a camada nasce sobre o celular do hero.
  if (secao === 'provas' && anterior === 'hero') {
    const caixa = props.retanguloHero()
    if (caixa) passar(caixa, props.ladoDe('provas'))
  }
  emit('parar', secao)
}

// Sempre ativo enquanto montado: a home desmonta o componente ao sair do desktop,
// e o useViajante mata os triggers e o tween no onBeforeUnmount.
const { passar, atualizar } = useViajante({
  camada: raiz,
  ativo: ref(true),
  secoes: () => props.secoes(),
  aoParar,
  ladoDe: (secao) => props.ladoDe(secao),
})

// A seção do Instagram aparece depois da busca: os triggers abaixo dela mudam de lugar.
watch(
  () => props.instagram,
  () => nextTick(atualizar),
)
</script>

<template>
  <div
    ref="raiz"
    class="viajante"
    :class="{ 'sem-tela': semTela, 'com-links': comLinks }"
    aria-hidden="true"
    :inert="comLinks ? undefined : true"
  >
    <div class="aparelho">
      <div class="scr">
        <template v-if="exibida">
          <TelaModelo
            v-if="exibida.tipo === 'modelo'"
            :modelo="segmentoDe(exibida.slug).modeloExemplo"
            :rotulo-exemplo="rotuloExemplo"
            carregamento="eager"
          />
          <TelaPlano
            v-else-if="exibida.tipo === 'plano'"
            :indice="exibida.indice"
            :segmento="segmento"
            :painel="{ tituloPainel: painel.tituloPainel, itens: itensPainel }"
            :textos="textos"
            :rotulo-exemplo="rotuloExemplo"
          />
          <template v-else-if="exibida.tipo === 'trabalho' && trabalho">
            <div
              v-if="trabalho.tela.tipo === 'imagem'"
              class="tela-trabalho"
              :style="{ '--fundo': trabalho.tela.fundo ?? '#fff' }"
            >
              <img :src="trabalho.tela.imagem.src" :alt="trabalho.tela.imagem.alt" decoding="async" />
            </div>
            <TelaModelo
              v-else
              :modelo="segmentoDe(trabalho.tela.slug).modeloExemplo"
              :rotulo-exemplo="rotuloExemplo"
            />
          </template>
          <div v-else-if="exibida.tipo === 'painel'" class="tela-site">
            <img :src="painel.foto.src" :alt="painel.foto.alt" decoding="async" />
            <div class="corpo">
              <h3>{{ painel.tituloSite }}</h3>
              <div v-for="[nome, preco] in itensPainel" :key="nome" class="linha">
                <span>{{ nome }}</span><strong>{{ formatarPreco(preco) }}</strong>
              </div>
            </div>
          </div>
          <TelaConversa v-else-if="exibida.tipo === 'conversa'" :passo="exibida.passo" :textos="textos.conversa" />
          <!-- Montado já com os dados: o vídeo do Reel só é observado no onMounted da tela. -->
          <TelaPerfilInstagram
            v-else-if="exibida.tipo === 'instagram' && instagram"
            :dados="instagram"
            :textos="textosInstagram"
            @vazio="emit('instagram-vazio')"
          />
        </template>
        <div class="tide" :class="{ cover: cobrindo }">
          <LinhaMare class="onda" :animada="!reduzirMovimento && cobrindo" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* A camada fixa: encostada na borda direita do .conteudo das seções (até 1240px, 5vw de respiro)
   e centrada na vertical abaixo do cabeçalho. O GSAP só escreve transform e opacity nela;
   começa invisível até a primeira parada. */
.viajante {
  --alto: min(560px, calc(100vh - 136px));
  position: fixed;
  z-index: 20;
  top: 88px;
  bottom: 24px;
  right: max(5vw, calc((100vw - 1240px) / 2));
  height: var(--alto);
  width: calc(var(--alto) * 9 / 19);
  margin-block: auto;
  opacity: 0;
  pointer-events: none;
  transform-origin: center;
  will-change: transform, opacity;
}

/* Com o perfil do Instagram, os posts podem ser clicados e a grade rola dentro da tela. */
.viajante.com-links {
  pointer-events: auto;
}

/* Moldura igual à do CelularModelo, em proporção ao tamanho da camada. */
.aparelho {
  position: relative;
  height: 100%;
  background: #0b1d24;
  border-radius: 44px;
  padding: 10px;
  box-shadow:
    0 40px 80px -30px #0a2530cc,
    inset 0 0 0 2px #ffffff22;
}

.aparelho::before {
  content: "";
  position: absolute;
  top: 18px;
  left: 50%;
  width: 74px;
  height: 20px;
  margin-left: -37px;
  background: #0b1d24;
  border-radius: 20px;
  z-index: 6;
}

/* Sem tela (hero, Quem faz, Perguntas, Instagram fora do ar): o aparelho some. Só a saída é
   suave; a volta é imediata, para a passagem do hero não mostrar um aparelho meio transparente
   (quem faz a entrada suave é o tween de opacity da camada). */
.sem-tela .aparelho {
  opacity: 0;
  transition: opacity 0.35s ease;
}

.scr {
  position: relative;
  height: 100%;
  border-radius: 34px;
  overflow: hidden;
  background: #fff;
  isolation: isolate;
}

.tela-trabalho {
  position: absolute;
  inset: 0;
  background: var(--fundo);
}

.tela-trabalho img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  display: block;
}

.tela-site {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  background: #fff;
  color: var(--color-fundo);
  font-size: 13.5px;
  line-height: 1.35;
}

.tela-site img {
  display: block;
  width: 100%;
  height: 40%;
  flex: none;
  object-fit: cover;
}

.corpo {
  padding: 16px;
}

.corpo h3 {
  font-size: 19px;
  margin-bottom: 8px;
}

.linha {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 0;
  border-top: 1px solid #0001;
}

.linha strong {
  white-space: nowrap;
  color: var(--color-mare-texto);
}

/* A troca de tela: a água sobe, cobre, o conteúdo muda e ela desce (como no hero). */
.tide {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 0;
  z-index: 5;
  transition: height 0.4s cubic-bezier(0.65, 0, 0.35, 1);
}

.tide::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(var(--color-mare), var(--color-babitonga));
}

.tide.cover {
  height: calc(100% + 20px);
}

.onda {
  position: absolute;
  left: 0;
  right: 0;
  top: -15px;
  opacity: 0;
  transition: opacity 0.15s 0.3s;
}

.tide.cover .onda {
  opacity: 1;
  transition-delay: 0s;
}

@media (prefers-reduced-motion: reduce) {
  .aparelho,
  .tide,
  .onda {
    transition: none;
  }
}
</style>
