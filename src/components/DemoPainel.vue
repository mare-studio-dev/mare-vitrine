<script setup lang="ts">
import { reactive, ref, useId } from 'vue'
import { formatarPreco, lerPreco } from '../lib/preco'
import type { Imagem } from '../tipos'

const props = defineProps<{
  /** Desktop com o celular viajante: o celular é o site, então a camada do site sai. */
  semSite?: boolean
  painel: {
    titulo: string
    texto: string
    convite: string
    tituloSite: string
    tituloPainel: string
    foto: Imagem
    itens: [string, number][]
  }
}>()

const emit = defineEmits<{ itens: [[string, number][]] }>()

const id = useId()
/** O que está escrito em cada campo; o site lê daqui. */
const textos = reactive(props.painel.itens.map(([, preco]) => String(preco)))
/** Linha que acabou de mudar, para o realce amarelo. */
const realce = ref<number | null>(null)

function mudar(indice: number) {
  emit(
    'itens',
    props.painel.itens.map(([nome], i) => [nome, lerPreco(textos[i])]),
  )
  realce.value = null
  requestAnimationFrame(() => (realce.value = indice))
}
</script>

<template>
  <section id="painel" class="faixa">
    <div class="conteudo edit">
      <div>
        <h2>{{ painel.titulo }}</h2>
        <p class="lede">{{ painel.texto }}</p>
        <p class="nota">{{ painel.convite }}</p>
      </div>
      <div class="camadas" :class="{ 'sem-site': semSite }">
        <div v-if="!semSite" class="lay site">
          <img :src="painel.foto.src" :alt="painel.foto.alt" loading="lazy" decoding="async" />
          <div class="b">
            <h3>{{ painel.tituloSite }}</h3>
            <div
              v-for="([nome], i) in painel.itens"
              :key="nome"
              class="it"
              :class="{ realce: realce === i }"
              @animationend="realce = null"
            >
              <span>{{ nome }}</span><strong>{{ formatarPreco(lerPreco(textos[i])) }}</strong>
            </div>
          </div>
        </div>
        <div class="lay adm escura">
          <h3>{{ painel.tituloPainel }}</h3>
          <div v-for="([nome], i) in painel.itens" :key="nome" class="it">
            <label :for="`${id}-${i}`">{{ nome }}</label>
            <input
              :id="`${id}-${i}`"
              type="number"
              inputmode="numeric"
              min="0"
              v-model="textos[i]"
              @input="mudar(i)"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.edit {
  display: grid;
  gap: 40px;
  align-items: center;
}

.nota {
  font-size: 16px;
  opacity: 0.8;
  margin-top: 16px;
}

.camadas {
  position: relative;
  min-height: 430px;
}

.lay {
  position: absolute;
  width: min(310px, 82%);
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 24px 48px -24px #0a253090;
}

.site {
  right: 0;
  top: 0;
  background: #fff;
  border: 1px solid var(--color-linha);
}

.site img {
  display: block;
  width: 100%;
  height: 120px;
  object-fit: cover;
}

.adm {
  left: 0;
  bottom: 0;
  padding: 18px;
}

.b {
  padding: 14px 18px 18px;
}

h3 {
  font-size: 18px;
  margin-bottom: 8px;
}

.it {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  border-top: 1px solid #0001;
}

.adm .it {
  border-color: #fff2;
}

input {
  width: 96px;
  min-height: 44px;
  font: 600 16px var(--font-texto);
  padding: 6px 8px;
  border-radius: 8px;
  border: 1.5px solid #ffffff60;
  background: #ffffff14;
  color: #fff;
}

/* Responde à edição: a linha do site pisca em amarelo e some. */
.realce {
  animation: realce 1s ease;
}

@keyframes realce {
  from {
    background: var(--color-boia);
  }
  to {
    background: transparent;
  }
}

@media (prefers-reduced-motion: reduce) {
  .realce {
    animation-duration: 0.01s;
  }
}

@media (min-width: 900px) {
  .edit {
    grid-template-columns: 0.9fr 1.1fr;
  }
}

/* Sem a camada do site, o painel fica sozinho e centrado na coluna. */
.camadas.sem-site {
  min-height: 0;
  display: grid;
  justify-items: center;
}

.camadas.sem-site .adm {
  position: relative;
}

@media (max-width: 600px) {
  .camadas {
    min-height: 0;
    display: grid;
    gap: 16px;
  }

  .lay {
    position: relative;
    width: 100%;
  }
}
</style>
