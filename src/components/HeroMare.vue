<script setup lang="ts">
import { useResizeObserver } from '@vueuse/core'
import { computed, onMounted, ref } from 'vue'
import type { LinkNavegacao, ModeloExemplo, Imagem, Segmento } from '../tipos'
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
  /** Progresso da maré, de 0 (foto cheia) a 1 (cartão com o celular). */
  p: number
  sx: string
  reduzirMovimento: boolean
}>()

const emit = defineEmits<{ escolher: [slug: string]; ocupado: [boolean] }>()

const raiz = ref<HTMLElement | null>(null)
const seletorAtivo = computed(() => props.p > 0.75)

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
  if (props.p > 0.3) rolarPara(false)
}

// Abaixo de 900px as pílulas ficam em cima do celular. O aparelho mantém o desenho da tela
// (largura fixa) e só a escala diminui para caber entre as pílulas e a barra do WhatsApp:
// assim a tela do modelo nunca fica espremida em celulares baixos.
const fixo = ref<HTMLElement | null>(null)
const seletorEl = ref<HTMLElement | null>(null)
const escala = ref(1)
const ESPACO_ACIMA = 16

function ajustarEscala() {
  const caixa = fixo.value
  const sel = seletorEl.value
  const cel = caixa?.querySelector<HTMLElement>('.celular')
  if (!caixa || !sel || !cel) return
  if (window.innerWidth >= 900) {
    escala.value = 1
    return
  }
  const margemBaixo = parseFloat(getComputedStyle(cel).marginBottom) || 0
  const livre = caixa.clientHeight - (sel.offsetTop + sel.offsetHeight + ESPACO_ACIMA) - margemBaixo
  escala.value = Math.max(0.4, Math.min(1, livre / cel.offsetHeight))
}

useResizeObserver(fixo, ajustarEscala)
useResizeObserver(seletorEl, ajustarEscala)

// Baixa as fotos dos outros modelos depois da carga, para a troca no celular não piscar.
onMounted(() => {
  ajustarEscala()
  window.setTimeout(() => {
    for (const s of props.segmentos) new Image().src = s.modeloExemplo.foto.src
  }, 1500)
})
</script>

<template>
  <section id="hero" ref="raiz" class="hero" :style="{ '--p': p.toFixed(3), '--sx': sx, '--escala': escala.toFixed(3) }">
    <div ref="fixo" class="fixo">
      <div class="foto">
        <img
          :src="hero.foto.src"
          :alt="hero.foto.alt"
          :width="hero.foto.largura"
          :height="hero.foto.altura"
          fetchpriority="high"
          decoding="async"
        />
      </div>

      <div class="texto sobre-escuro" @focusin="aoFocarTitulo">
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
        <CelularModelo
          class="celular"
          :modelo="modelo"
          :rotulo-exemplo="rotuloExemplo"
          :reduzir-movimento="reduzirMovimento"
          @ocupado="emit('ocupado', $event)"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Medidas do protótipo v7. --p vem da rolagem (useMare) e --sx do respiro lateral. */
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
}

/* A foto encolhe até virar um cartão. Ligada à rolagem, então continua com reduced motion. */
.foto {
  position: absolute;
  inset: 0;
  clip-path: inset(
    calc(var(--p) * max(12%, calc(env(safe-area-inset-top, 0px) + 70px)))
      calc(var(--p) * var(--sx)) calc(var(--p) * 34%) calc(var(--p) * var(--sx))
      round calc(var(--p) * 32px)
  );
  background: var(--color-mare);
  will-change: clip-path;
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
  transform: scale(calc(1.08 - var(--p) * 0.08));
}

.texto {
  position: absolute;
  left: var(--g);
  right: var(--gr);
  bottom: calc(48px + env(safe-area-inset-bottom, 0px));
  z-index: 3;
  color: #fff;
  opacity: calc(1 - var(--p) * 2.2);
  transform: translateY(calc(var(--p) * -60px));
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
  transform: translateY(calc((1 - var(--p)) * 110%)) scale(var(--escala, 1));
  transform-origin: bottom center;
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
  opacity: calc(var(--p) * 2.5 - 1.4);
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
    transform: translateY(calc((1 - var(--p)) * 110%)) scale(0.62);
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
