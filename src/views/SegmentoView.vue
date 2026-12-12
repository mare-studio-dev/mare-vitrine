<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core'
import { computed } from 'vue'
import BotaoWhatsApp from '../components/BotaoWhatsApp.vue'
import CelularModelo from '../components/CelularModelo.vue'
import ChamadaFinal from '../components/ChamadaFinal.vue'
import FaixaProvas from '../components/FaixaProvas.vue'
import { useLinkWhatsApp } from '../composables/useLinkWhatsApp'
import { config } from '../config'
import { rotaDoDestino } from '../lib/navegacao'

// A rota só chega aqui com um slug que existe (o router redireciona os outros).
const props = defineProps<{ segmento: string }>()

const dados = computed(() => config.segmentos.find((s) => s.slug === props.segmento) ?? config.segmentos[0])
const pagina = computed(() => dados.value.paginaSegmento)
const link = useLinkWhatsApp()
const movimento = usePreferredReducedMotion()
const reduzir = computed(() => movimento.value === 'reduce')
const textos = config.paginaSegmento
</script>

<template>
  <section class="faixa escura topo">
    <div class="conteudo grade-topo">
      <div>
        <RouterLink class="voltar" to="/modelos">{{ textos.voltar }}</RouterLink>
        <p class="segmento">{{ dados.nome }}</p>
        <h1>{{ pagina.titulo }}</h1>
        <p class="lede">{{ pagina.subtitulo }}</p>
        <div class="ctas">
          <BotaoWhatsApp :texto="textos.botaoWhatsApp" :href="link" :posicao="`segmento-${dados.slug}`" />
          <a v-if="dados.demoUrl" class="btn" :href="dados.demoUrl" target="_blank" rel="noopener">
            {{ config.paginaModelos.verAoVivo }}
          </a>
        </div>
      </div>
      <figure>
        <CelularModelo
          class="celular"
          :modelo="dados.modeloExemplo"
          :rotulo-exemplo="config.interface.modeloExemplo"
          :reduzir-movimento="reduzir"
        />
        <figcaption>{{ config.interface.modeloExemplo }}: {{ dados.modeloExemplo.nomeNegocio }}</figcaption>
      </figure>
    </div>
  </section>

  <section class="faixa">
    <div class="conteudo duas-colunas">
      <div>
        <h2>{{ textos.tituloResolve }}</h2>
        <ul class="resolve">
          <li v-for="item in pagina.resolve" :key="item">{{ item }}</li>
        </ul>
      </div>
      <div class="plano">
        <h2>{{ textos.tituloPlano }}</h2>
        <p class="lede">{{ pagina.planoSugerido }}</p>
        <RouterLink class="ver-precos" :to="rotaDoDestino(textos.verPrecos.destino)">
          {{ textos.verPrecos.texto }}
        </RouterLink>
      </div>
    </div>
  </section>

  <FaixaProvas :provas="config.provas" />
  <ChamadaFinal :chamada="config.chamadaFinal" :link-whats-app="link" />
</template>

<style scoped>
.topo {
  padding-top: calc(clamp(56px, 8vw, 120px) + 64px);
}

.grade-topo {
  display: grid;
  gap: 48px;
  align-items: center;
}

.voltar {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-weight: 600;
  color: var(--color-espuma);
}

.segmento {
  margin-top: 20px;
  color: var(--color-boia);
  font-weight: 600;
}

h1 {
  margin-top: 8px;
  font-size: clamp(40px, 6vw, 76px);
  max-width: 14ch;
}

.ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
}

figure {
  margin: 0;
  display: grid;
  justify-items: center;
  gap: 16px;
}

.celular {
  --largura-celular: min(260px, 66vw);
}

figcaption {
  font-size: 16px;
  opacity: 0.8;
}

.duas-colunas {
  display: grid;
  gap: 56px;
}

h2 {
  font-size: clamp(32px, 4vw, 52px);
}

.resolve {
  list-style: none;
  padding: 0;
  margin: 28px 0 0;
  display: grid;
  gap: 16px;
  max-width: 46ch;
  font-size: clamp(19px, 1.8vw, 22px);
}

.resolve li {
  padding-left: 30px;
  position: relative;
}

.resolve li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.6em;
  width: 18px;
  height: 7px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 6'%3E%3Cpath d='M0 3q4-4 8 0t8 0' fill='none' stroke='%231F7A8C' stroke-width='2'/%3E%3C/svg%3E")
    no-repeat center / contain;
}

.ver-precos {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-top: 12px;
  color: var(--color-mare-texto);
  font-weight: 600;
}

@media (min-width: 900px) {
  .grade-topo {
    grid-template-columns: 1.2fr 0.8fr;
  }

  .duas-colunas {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
