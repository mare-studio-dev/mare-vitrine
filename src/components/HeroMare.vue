<script setup lang="ts">
import { useResizeObserver } from '@vueuse/core'
import { onMounted, ref } from 'vue'
import { useMare } from '../composables/useMare'
import type { Imagem, LinkNavegacao, ModeloExemplo, Segmento } from '../tipos'
import BotaoWhatsApp from './BotaoWhatsApp.vue'
import CelularModelo from './CelularModelo.vue'
import SeletorSegmento from './SeletorSegmento.vue'

const props = defineProps<{
  hero: {
    titulo: string
    subtitulo: string
    foto: Imagem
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
}>()

const emit = defineEmits<{ escolher: [slug: string]; ocupado: [boolean] }>()

const raiz = ref<HTMLElement | null>(null)
const fixo = ref<HTMLElement | null>(null)
const foto = ref<HTMLElement | null>(null)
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
  if (foto.value) foto.value.style.transform = `scale(${1.08 - p * 0.08})`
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

// Abaixo de 900px as pílulas ficam em cima do celular. O aparelho mantém o desenho da tela
// (largura fixa) e só a escala diminui para caber entre as pílulas e a barra do WhatsApp.
// No celular deitado (tela baixa), o aparelho fica ao lado das pílulas em escala 0,62.
const ESPACO_ACIMA = 16
const DEITADO = '(orientation: landscape) and (max-height: 560px) and (max-width: 899px)'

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
  if (window.innerWidth >= 900) escala = 1
  else if (window.matchMedia?.(DEITADO).matches) escala = 0.62
  else {
    const margemBaixo = parseFloat(getComputedStyle(cel).marginBottom) || 0
    const livre = caixa.clientHeight - (sel.offsetTop + sel.offsetHeight + ESPACO_ACIMA) - margemBaixo
    escala = Math.max(0.4, Math.min(1, livre / cel.offsetHeight))
  }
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

defineExpose({ aplicar })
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
        />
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
          <RouterLink class="btn" :to="{ path: '/', hash: hero.botaoModelos.destino }">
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
        <div ref="celular" class="celular">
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

.foto img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.08);
  will-change: transform;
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
.canto {
  position: absolute;
  z-index: 2;
  width: 32px;
  height: 32px;
  transform: scale(0);
  will-change: transform;
}

.ce {
  top: 0;
  left: 0;
  transform-origin: 0 0;
  background: radial-gradient(circle at 100% 100%, transparent 31.5px, var(--color-espuma) 32px);
}

.cd {
  top: 0;
  right: 0;
  transform-origin: 100% 0;
  background: radial-gradient(circle at 0 100%, transparent 31.5px, var(--color-espuma) 32px);
}

.be {
  bottom: 0;
  left: 0;
  transform-origin: 0 100%;
  background: radial-gradient(circle at 100% 0, transparent 31.5px, var(--color-espuma) 32px);
}

.bd {
  bottom: 0;
  right: 0;
  transform-origin: 100% 100%;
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

.seletor {
  position: absolute;
  left: calc(var(--g) + 12px);
  right: calc(var(--gr) + 12px);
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

@media (min-width: 900px) {
  .celular {
    --largura-celular: min(280px, calc((100svh - 330px) * 0.47));
  }

  .seletor {
    left: calc(18% + 40px);
    right: auto;
    width: min(360px, calc(64vw - 420px));
    top: calc(12% + 40px);
  }

  .subida {
    place-items: end end;
    padding-right: calc(18% + clamp(24px, 5vw, 80px));
  }
}

/* Celular deitado (tela baixa): pílulas à esquerda e aparelho menor à direita, como no desktop. */
@media (orientation: landscape) and (max-height: 560px) and (max-width: 899px) {
  .seletor {
    left: calc(18% + 24px);
    right: auto;
    width: calc(64vw - 200px);
    top: calc(max(12%, 70px) + 12px);
    gap: 10px;
  }

  .seletor h2 {
    font-size: 22px;
    max-width: none;
  }

  .subida {
    place-items: end end;
    padding-right: calc(18% + 24px);
  }

  /* O aparelho mantém a tela de 200px e só é reduzido na exibição, para o conteúdo não espremer. */
  .celular {
    position: absolute;
    right: calc(18% + 24px);
    bottom: 18px;
    margin: 0;
    --largura-celular: 200px;
    transform-origin: bottom right;
  }
}

/* No celular, o aparelho para acima da barra fixa do WhatsApp. */
@media (max-width: 720px) {
  .seletor h2 {
    font-size: 24px;
  }

  .celular {
    margin-bottom: calc(78px + env(safe-area-inset-bottom, 0px));
  }
}
</style>
