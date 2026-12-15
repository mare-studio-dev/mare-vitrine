<script setup lang="ts">
import { useIntersectionObserver, useResizeObserver } from '@vueuse/core'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useMare } from '../composables/useMare'
import { escalaCelular, modoHero } from '../lib/mare'
import { rotaDoDestino } from '../lib/navegacao'
import { videoPermitido } from '../lib/videoFundo'
import type { Imagem, LinkNavegacao, ModeloExemplo, Segmento, VideoFundo } from '../tipos'
import BotaoWhatsApp from './BotaoWhatsApp.vue'
import CelularModelo from './CelularModelo.vue'
import SeletorSegmento from './SeletorSegmento.vue'

const props = defineProps<{
  hero: {
    titulo: string
    subtitulo: string
    foto: Imagem
    video?: VideoFundo
    botaoWhatsApp: string
    botaoModelos: LinkNavegacao
  }
  seletor: { titulo: string; rotulo: string }
  segmentos: Segmento[]
  ativo: string
  modelo: ModeloExemplo
  ocupado: boolean
  linkWhatsApp: string
  rotuloExemplo: string
  reduzirMovimento: boolean
  /** O celular viajante tomou o lugar deste: o aparelho fica invisível, mas mantém o espaço. */
  celularOculto?: boolean
}>()

const emit = defineEmits<{ escolher: [slug: string]; ocupado: [boolean] }>()

const raiz = ref<HTMLElement | null>(null)
const fixo = ref<HTMLElement | null>(null)
const foto = ref<HTMLElement | null>(null)
const video = ref<HTMLVideoElement | null>(null)
const texto = ref<HTMLElement | null>(null)
const seletorEl = ref<HTMLElement | null>(null)
const celular = ref<HTMLElement | null>(null)
const cima = ref<HTMLElement | null>(null)
const baixo = ref<HTMLElement | null>(null)
const esq = ref<HTMLElement | null>(null)
const dir = ref<HTMLElement | null>(null)
const cantos = ref<HTMLElement[]>([])

/** Medidas finais das faixas (px), lidas só na montagem e no resize. */
let medidas = { topo: 0, baixo: 0, lado: 0 }
let escala = 1
let pAtual = 0

const limitar = (v: number) => Math.min(1, Math.max(0, v))

/**
 * Um quadro da maré. Só transform e opacity, escritos direto no elemento:
 * - a foto "encolhe" porque quatro faixas cor Espuma e quatro cantos arredondados
 *   deslizam por cima dela (antes era clip-path, que repintava a foto inteira a cada quadro);
 * - o título some, as pílulas aparecem e o celular sobe.
 */
function aplicar(p: number) {
  pAtual = p
  const { topo, baixo: b, lado } = medidas
  const zoom = `scale(${1.08 - p * 0.08})`
  if (foto.value) foto.value.style.transform = zoom
  if (video.value) video.value.style.transform = zoom
  if (cima.value) cima.value.style.transform = `translateY(${(p - 1) * 100}%)`
  if (baixo.value) baixo.value.style.transform = `translateY(${(1 - p) * 100}%)`
  if (esq.value) esq.value.style.transform = `translateX(${(p - 1) * 100}%)`
  if (dir.value) dir.value.style.transform = `translateX(${(1 - p) * 100}%)`
  const [ce, cd, be, bd] = cantos.value
  if (ce) ce.style.transform = `translate(${p * lado}px, ${p * topo}px) scale(${p})`
  if (cd) cd.style.transform = `translate(${-p * lado}px, ${p * topo}px) scale(${p})`
  if (be) be.style.transform = `translate(${p * lado}px, ${-p * b}px) scale(${p})`
  if (bd) bd.style.transform = `translate(${-p * lado}px, ${-p * b}px) scale(${p})`
  if (texto.value) {
    texto.value.style.opacity = String(limitar(1 - p * 2.2))
    texto.value.style.transform = `translateY(${p * -60}px)`
    // Depois de sumir, os botões do título não podem receber clique "no vazio".
    texto.value.style.pointerEvents = p > 0.3 ? 'none' : ''
  }
  if (seletorEl.value) seletorEl.value.style.opacity = String(limitar(p * 2.5 - 1.4))
  if (celular.value) celular.value.style.transform = `translateY(${(1 - p) * 110}%) scale(${escala})`
}

const { seletorAtivo, tituloAtivo } = useMare(raiz, aplicar)

/** Fim do efeito: 60% do percurso da seção (mesma conta de progressoMare). */
function rolarPara(fim: boolean) {
  const el = raiz.value
  if (!el) return
  const topo = el.getBoundingClientRect().top + window.scrollY
  const destino = fim ? topo + (el.offsetHeight - window.innerHeight) * 0.6 : topo
  window.scrollTo({ top: destino, behavior: 'instant' })
}

// Teclado: ao focar as pílulas antes de elas aparecerem, a página vai até o fim do efeito;
// ao voltar para os botões do título, volta ao topo. Assim o foco nunca fica num elemento invisível.
function aoFocarSeletor() {
  if (!seletorAtivo.value) rolarPara(true)
}

function aoFocarTitulo() {
  if (!tituloAtivo.value) rolarPara(false)
}

// O aparelho mantém o desenho da tela (largura fixa) e só a escala muda, para caber no espaço
// livre de cada layout (ver escalaCelular): abaixo de 1024px as pílulas ficam em cima do celular;
// no celular deitado, o aparelho fica ao lado delas.
const ESPACO_ACIMA = 16
/** Espaço entre o cabeçalho e o topo do celular no desktop. */
const TOPO_DESKTOP = 80

function medir() {
  // Medida fracionária: offsetWidth arredonda (5% de 390px = 19,5px) e o canto
  // desencontrava meio pixel da faixa, deixando um fio da foto à mostra.
  const tamanho = (el: HTMLElement | null) => el?.getBoundingClientRect() ?? { width: 0, height: 0 }
  medidas = {
    topo: tamanho(cima.value).height,
    baixo: tamanho(baixo.value).height,
    lado: tamanho(esq.value).width,
  }
  const caixa = fixo.value
  const sel = seletorEl.value
  const cel = celular.value
  if (!caixa || !sel || !cel) return
  const modo = modoHero(window.innerWidth, window.innerHeight)
  const estilo = getComputedStyle(cel)
  const margemBaixo = parseFloat(estilo.marginBottom) || 0
  const alturaFixo = caixa.clientHeight
  let alturaLivre: number
  if (modo === 'desktop') alturaLivre = alturaFixo - TOPO_DESKTOP - margemBaixo
  else if (modo === 'deitado') alturaLivre = alturaFixo - medidas.topo - 8 - (parseFloat(estilo.bottom) || 0)
  else alturaLivre = alturaFixo - (sel.offsetTop + sel.offsetHeight + ESPACO_ACIMA) - margemBaixo
  escala = escalaCelular(modo, {
    alturaJanela: window.innerHeight,
    alturaLivre,
    alturaCelular: cel.offsetHeight,
    larguraCelular: cel.offsetWidth,
  })
  aplicar(pAtual)
}

useResizeObserver(fixo, medir)
useResizeObserver(seletorEl, medir)

// Baixa as fotos dos outros modelos depois da carga, para a troca no celular não piscar.
onMounted(() => {
  medir()
  window.setTimeout(() => {
    for (const s of props.segmentos) new Image().src = s.modeloExemplo.foto.src
  }, 1500)
})

// Ondas em vídeo: a foto é o que carrega primeiro (LCP). O vídeo só entra depois da página
// carregada, nunca com "reduzir movimento" ou economia de dados, e pausa fora da tela.
const mostrarVideo = ref(false)
const videoTocando = ref(false)
let esperaVideo = 0

function agendarVideo() {
  if (!videoPermitido(props.hero.video, props.reduzirMovimento)) return
  const iniciar = () => {
    esperaVideo = window.setTimeout(() => (mostrarVideo.value = true), 600)
  }
  if (document.readyState === 'complete') iniciar()
  else window.addEventListener('load', iniciar, { once: true })
}

onMounted(agendarVideo)
onBeforeUnmount(() => window.clearTimeout(esperaVideo))

watch(
  () => props.reduzirMovimento,
  (reduzir) => {
    if (reduzir) {
      window.clearTimeout(esperaVideo)
      mostrarVideo.value = false
      videoTocando.value = false
    } else if (!mostrarVideo.value) agendarVideo()
  },
)

useIntersectionObserver(raiz, ([entrada]) => {
  const v = video.value
  if (!v) return
  if (entrada?.isIntersecting) v.play().catch(() => {})
  else v.pause()
})

function aoMontarVideo(el: unknown) {
  video.value = el as HTMLVideoElement | null
  if (video.value) {
    aplicar(pAtual)
  }
}

/** Caixa do celular na tela, para o celular viajante nascer exatamente ali. */
function retanguloCelular(): DOMRect {
  return (celular.value ?? document.body).getBoundingClientRect()
}

defineExpose({ aplicar, retanguloCelular })
</script>

<template>
  <section id="hero" ref="raiz" class="hero">
    <div ref="fixo" class="fixo">
      <div class="foto">
        <img
          ref="foto"
          :src="hero.foto.src"
          :alt="hero.foto.alt"
          :width="hero.foto.largura"
          :height="hero.foto.altura"
          fetchpriority="high"
          decoding="async"
          :class="{ escondida: videoTocando }"
        />
        <video
          v-if="mostrarVideo && hero.video"
          :ref="aoMontarVideo"
          class="ondas"
          :class="{ tocando: videoTocando }"
          autoplay
          muted
          loop
          playsinline
          disablepictureinpicture
          preload="auto"
          aria-hidden="true"
          tabindex="-1"
          @playing="videoTocando = true"
          @pause="videoTocando = false"
        >
          <source :src="hero.video.webm" type="video/webm" />
          <source :src="hero.video.mp4" type="video/mp4" />
        </video>
      </div>

      <!-- Faixas e cantos cor Espuma que recortam a foto em cartão (ver aplicar()). -->
      <div ref="cima" class="cortina cima" aria-hidden="true" />
      <div ref="baixo" class="cortina baixo" aria-hidden="true" />
      <div ref="esq" class="cortina esq" aria-hidden="true" />
      <div ref="dir" class="cortina dir" aria-hidden="true" />
      <div v-for="c in ['ce', 'cd', 'be', 'bd']" :key="c" ref="cantos" class="canto" :class="c" aria-hidden="true" />

      <div ref="texto" class="texto sobre-escuro" @focusin="aoFocarTitulo">
        <h1>{{ hero.titulo }}</h1>
        <p>{{ hero.subtitulo }}</p>
        <div class="ctas">
          <BotaoWhatsApp :texto="hero.botaoWhatsApp" :href="linkWhatsApp" posicao="hero" />
          <RouterLink class="btn" :to="rotaDoDestino(hero.botaoModelos.destino)">
            {{ hero.botaoModelos.texto }}
          </RouterLink>
        </div>
      </div>

      <div ref="seletorEl" class="seletor sobre-escuro" :class="{ ativo: seletorAtivo }" @focusin="aoFocarSeletor">
        <h2>{{ seletor.titulo }}</h2>
        <SeletorSegmento
          :segmentos="segmentos"
          :ativo="ativo"
          :rotulo="seletor.rotulo"
          :bloqueado="ocupado"
          @escolher="emit('escolher', $event)"
        />
      </div>

      <div class="subida">
        <div ref="celular" class="celular" :class="{ oculto: celularOculto }">
          <CelularModelo
            :modelo="modelo"
            :rotulo-exemplo="rotuloExemplo"
            :reduzir-movimento="reduzirMovimento"
            @ocupado="emit('ocupado', $event)"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Medidas do protótipo v7. Os estados intermediários (p entre 0 e 1) são escritos pelo
   aplicar() em transform/opacity; aqui ficam só as posições finais e o estado inicial (p = 0). */
.hero {
  position: relative;
  height: 230svh;
  background: var(--color-espuma);
}

.fixo {
  position: sticky;
  top: 0;
  height: 100svh;
  overflow: hidden;
  /* Respiro lateral do cartão. */
  --lado: 18%;
}

@media (max-width: 599px) {
  .fixo {
    --lado: 5%;
  }
}

/* A foto encolhe até virar um cartão. Ligada à rolagem, então continua com reduced motion. */
.foto {
  position: absolute;
  inset: 0;
  background: var(--color-mare);
}

.foto::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(180deg, #0a253055 0%, #0a253000 35%, #0a2530cc 100%);
}

.foto img,
.foto video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.08);
  will-change: transform;
}

/* O vídeo só aparece quando já está tocando (sem quadro preto). Nesse instante a foto sai de
   cena (visibility, não opacity): duas camadas de tela cheia empilhadas custavam GPU na rolagem.
   O primeiro quadro do vídeo é a própria foto, então a troca é seca e não pisca. */
.foto video {
  opacity: 0;
}

.foto img.escondida {
  visibility: hidden;
}

.foto video.tocando {
  opacity: 1;
}

/* Faixas que entram pelas bordas: a parte da foto que sobra entre elas é o cartão. */
.cortina {
  position: absolute;
  z-index: 2;
  background: var(--color-espuma);
  will-change: transform;
}

.cima {
  left: 0;
  right: 0;
  top: 0;
  height: max(12%, calc(env(safe-area-inset-top, 0px) + 70px));
  transform: translateY(-100%);
}

.baixo {
  left: 0;
  right: 0;
  bottom: 0;
  height: 34%;
  transform: translateY(100%);
}

.esq,
.dir {
  top: 0;
  bottom: 0;
  width: var(--lado);
}

.esq {
  left: 0;
  transform: translateX(-100%);
}

.dir {
  right: 0;
  transform: translateX(100%);
}

/* Cantos arredondados do cartão (raio final de 32px, crescendo com p). */
/* 33px com 1px para fora: a sobra cobre as faixas e evita o fio da foto em larguras fracionárias. */
.canto {
  position: absolute;
  z-index: 2;
  width: 33px;
  height: 33px;
  transform: scale(0);
  will-change: transform;
}

.ce {
  top: -1px;
  left: -1px;
  transform-origin: 1px 1px;
  background: radial-gradient(circle at 100% 100%, transparent 31.5px, var(--color-espuma) 32px);
}

.cd {
  top: -1px;
  right: -1px;
  transform-origin: calc(100% - 1px) 1px;
  background: radial-gradient(circle at 0 100%, transparent 31.5px, var(--color-espuma) 32px);
}

.be {
  bottom: -1px;
  left: -1px;
  transform-origin: 1px calc(100% - 1px);
  background: radial-gradient(circle at 100% 0, transparent 31.5px, var(--color-espuma) 32px);
}

.bd {
  bottom: -1px;
  right: -1px;
  transform-origin: calc(100% - 1px) calc(100% - 1px);
  background: radial-gradient(circle at 0 0, transparent 31.5px, var(--color-espuma) 32px);
}

.texto {
  position: absolute;
  left: var(--g);
  right: var(--gr);
  bottom: calc(48px + env(safe-area-inset-bottom, 0px));
  z-index: 3;
  color: #fff;
}

.texto p {
  max-width: 38ch;
  margin-top: 20px;
  font-size: clamp(19px, 1.8vw, 24px);
  line-height: 1.4;
}

.ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 26px;
}

.subida {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: grid;
  place-items: end center;
  pointer-events: none;
}

.celular {
  --largura-celular: min(260px, 66vw);
  transform: translateY(110%);
  transform-origin: bottom center;
  will-change: transform;
  pointer-events: auto;
  margin-bottom: max(3svh, 18px);
}

.celular.oculto {
  visibility: hidden;
}

.seletor {
  position: absolute;
  /* Alinhado ao cartão (--lado), para as pílulas nunca ficarem fora dele. */
  left: calc(var(--lado) + 16px);
  right: calc(var(--lado) + 16px);
  top: max(calc(12% + 14px), calc(env(safe-area-inset-top, 0px) + 84px));
  z-index: 5;
  display: flex;
  flex-direction: column;
  gap: 14px;
  opacity: 0;
  pointer-events: none;
}

/* As pílulas só recebem clique quando o cartão já se formou. */
.seletor.ativo {
  pointer-events: auto;
}

.seletor h2 {
  font-size: clamp(26px, 3.6vw, 44px);
  color: #fff;
  max-width: 18ch;
  text-shadow: 0 2px 20px #0a253080;
}

/* Desktop (bate com modoHero em lib/mare.ts): pílulas à esquerda do cartão e celular à direita.
   O celular é desenhado com 280px; a escala (aplicar/escalaCelular) dá o tamanho do protótipo. */
@media (min-width: 1024px) {
  .celular {
    --largura-celular: 280px;
    transform-origin: bottom right;
  }

  .seletor {
    left: calc(18% + 40px);
    right: auto;
    width: max(240px, min(360px, calc(64vw - 420px)));
    top: calc(12% + 40px);
  }

  .subida {
    place-items: end end;
    padding-right: calc(18% + clamp(24px, 5vw, 80px));
  }
}

/* No celular em pé, o aparelho para acima da barra fixa do WhatsApp. */
@media (max-width: 720px) {
  .seletor h2 {
    font-size: 24px;
  }

  .celular {
    margin-bottom: calc(78px + env(safe-area-inset-bottom, 0px));
  }
}

/* Celular deitado (tela baixa, bate com modoHero): cartão mais largo e mais alto, pílulas à
   esquerda e aparelho à direita. Vem depois do bloco acima para valer sobre ele. */
@media (orientation: landscape) and (max-height: 560px) and (max-width: 1023px) {
  .fixo {
    --lado: 5%;
  }

  .baixo {
    height: 12%;
  }

  .seletor {
    right: auto;
    width: min(420px, calc(90vw - 220px));
    top: calc(max(12%, 70px) + 12px);
    gap: 10px;
  }

  .seletor h2 {
    font-size: 22px;
    max-width: none;
  }

  .celular {
    position: absolute;
    right: calc(var(--lado) + 16px);
    bottom: 18px;
    margin: 0;
    --largura-celular: 200px;
    transform-origin: bottom right;
  }
}

/* Deitado e estreito: a barra do WhatsApp aparece, então o aparelho para acima dela. */
@media (orientation: landscape) and (max-height: 560px) and (max-width: 720px) {
  .celular {
    bottom: calc(72px + env(safe-area-inset-bottom, 0px));
  }
}
</style>
