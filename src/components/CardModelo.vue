<script setup lang="ts">
import type { Segmento } from '../tipos'
import CelularModelo from './CelularModelo.vue'
import PreviaVideo from './PreviaVideo.vue'

withDefaults(
  defineProps<{
    segmento: Segmento
    rotuloExemplo: string
    /** Texto do botão que leva o modelo ao celular do hero (home). */
    verNoCelular?: string
    /** Na página /modelos, o card leva à página do segmento. */
    destino?: string
    textoDestino?: string
    textoAoVivo?: string
    /** Nível do título: 3 na home (abaixo do h2 da seção), 2 em /modelos (logo abaixo do h1). */
    nivelTitulo?: 2 | 3
  }>(),
  { nivelTitulo: 3 },
)

const emit = defineEmits<{ 'ver-no-celular': [slug: string] }>()
</script>

<template>
  <article class="mc">
    <div class="foto">
      <img
        :src="segmento.modeloExemplo.foto.src"
        :alt="segmento.modeloExemplo.foto.alt"
        :srcset="segmento.modeloExemplo.foto.srcset"
        sizes="(max-width: 600px) 80vw, (max-width: 900px) 90vw, 450px"
        loading="lazy"
        decoding="async"
      />
      <PreviaVideo v-if="segmento.previaVideo" :src="segmento.previaVideo" />
      <span class="aviso">{{ rotuloExemplo }}</span>
      <CelularModelo class="mini-celular" :modelo="segmento.modeloExemplo" :rotulo-exemplo="rotuloExemplo" tamanho="mini" />
    </div>
    <small>{{ segmento.nome }}</small>
    <component :is="`h${nivelTitulo}`" class="titulo-card">{{ segmento.modeloExemplo.nomeNegocio }}</component>
    <p>{{ segmento.modeloExemplo.descricao }}</p>
    <div class="acoes">
      <button v-if="verNoCelular" type="button" class="lnk" @click="emit('ver-no-celular', segmento.slug)">
        {{ verNoCelular }}
      </button>
      <RouterLink v-if="destino" class="lnk" :to="destino">{{ textoDestino }}</RouterLink>
      <a v-if="segmento.demoUrl && textoAoVivo" class="lnk" :href="segmento.demoUrl" target="_blank" rel="noopener">
        {{ textoAoVivo }}
      </a>
    </div>
  </article>
</template>

<style scoped>
/* Mesmo desenho do h3 global, valendo também quando o título é h2 (em /modelos). */
.titulo-card {
  font-size: clamp(24px, 2.2vw, 30px);
  font-weight: 700;
  max-width: none;
}

.mc {
  scroll-snap-align: start;
  display: grid;
  gap: 14px;
  align-content: start;
}

.foto {
  position: relative;
  height: 440px;
  border-radius: 24px;
  overflow: hidden;
  background: var(--color-mare);
}

.foto > img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.aviso {
  position: absolute;
  left: 14px;
  top: 14px;
  z-index: 2;
  padding: 4px 10px;
  border-radius: 999px;
  background: #0a2530b3;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
}

.mini-celular {
  position: absolute;
  right: 16px;
  bottom: 16px;
  z-index: 2;
}

small {
  color: var(--color-mare-texto);
  font-weight: 600;
  font-size: 16px;
}

.acoes {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
}

.lnk {
  background: none;
  border: 0;
  padding: 0;
  font: 600 18px var(--font-texto);
  color: var(--color-mare-texto);
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
}

@media (max-width: 600px) {
  .foto {
    height: 400px;
  }
}
</style>
