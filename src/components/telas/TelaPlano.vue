<script setup lang="ts">
import { computed, reactive, useId } from 'vue'
import type { Segmento, VitrineConfig } from '../../tipos'
import TelaModelo from '../TelaModelo.vue'

// As quatro telas da seção de planos, na ordem dos canais:
// 0 landing page, 1 site institucional (Sobre), 2 site com painel, 3 sistema sob medida (agenda).
const props = defineProps<{
  indice: number
  segmento: Segmento
  painel: { tituloPainel: string; itens: [string, number][] }
  textos: VitrineConfig['viajante']
  rotuloExemplo: string
}>()

const id = useId()
/** Preço de cada item, só aqui na tela: nada é enviado ou guardado. */
const precos = reactive(props.painel.itens.map(([, preco]) => String(preco)))

const modelo = computed(() => props.segmento.modeloExemplo)
const horarios = computed(() =>
  props.textos.agenda.horarios.map((hora, i) => ({ hora, ocupado: props.textos.agenda.ocupados.includes(i) })),
)
</script>

<template>
  <TelaModelo v-if="indice === 0" :modelo="modelo" :rotulo-exemplo="rotuloExemplo" carregamento="eager" />

  <div v-else-if="indice === 1" class="tela sobre" :style="{ '--bg': modelo.fundo, '--cor': modelo.cor }">
    <div class="foto"><img :src="modelo.foto.src" :alt="modelo.foto.alt" decoding="async" /></div>
    <h3>{{ textos.sobre.titulo }}: {{ modelo.nomeNegocio }}</h3>
    <p v-for="bloco in segmento.paginaSegmento.resolve" :key="bloco" class="bloco">{{ bloco }}</p>
  </div>

  <div v-else-if="indice === 2" class="tela painel escura">
    <h3>{{ painel.tituloPainel }}</h3>
    <div v-for="([nome], i) in painel.itens" :key="nome" class="item">
      <label :for="`${id}-${i}`">{{ nome }}</label>
      <input :id="`${id}-${i}`" v-model="precos[i]" type="text" inputmode="decimal" autocomplete="off" />
    </div>
  </div>

  <div v-else class="tela agenda">
    <h3>{{ textos.agenda.titulo }}</h3>
    <div
      v-for="h in horarios"
      :key="h.hora"
      class="horario"
      :class="{ ocupado: h.ocupado }"
    >
      <strong>{{ h.hora }}</strong>
      <span>{{ h.ocupado ? textos.agenda.rotuloOcupado : textos.agenda.rotuloLivre }}</span>
    </div>
  </div>
</template>

<style scoped>
.tela {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 48px 16px 16px;
  font-size: 13.5px;
  line-height: 1.35;
  overflow: hidden;
}

h3 {
  font-size: 19px;
  line-height: 1.1;
  margin: 0 0 2px;
}

.sobre {
  background: var(--bg);
  color: var(--color-fundo);
}

.sobre .foto {
  height: 34%;
  flex: none;
  border-radius: 14px;
  overflow: hidden;
  background: var(--cor);
}

.sobre img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.bloco {
  margin: 0;
  padding-left: 10px;
  border-left: 3px solid var(--cor);
}

.painel {
  background: var(--color-fundo);
  color: #fff;
}

.item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  border-top: 1px solid #fff2;
}

input {
  width: 84px;
  min-height: 36px;
  font: 600 15px var(--font-texto);
  text-align: right;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1.5px solid #ffffff60;
  background: #ffffff14;
  color: #fff;
}

.agenda {
  background: var(--color-espuma);
  color: var(--color-fundo);
}

.horario {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 11px 12px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid var(--color-linha);
}

.horario.ocupado {
  background: var(--color-babitonga);
  border-color: var(--color-babitonga);
  color: #fff;
}

.horario:not(.ocupado) span {
  color: var(--color-mare-texto);
  font-weight: 600;
}
</style>
