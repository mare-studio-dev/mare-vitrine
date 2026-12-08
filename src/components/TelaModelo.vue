<script setup lang="ts">
import type { ModeloExemplo } from '../tipos'

// A tela do site de exemplo que aparece dentro do celular.
withDefaults(
  defineProps<{ modelo: ModeloExemplo; rotuloExemplo: string; carregamento?: 'lazy' | 'eager' }>(),
  { carregamento: 'lazy' },
)
</script>

<template>
  <div class="m" :style="{ '--bg': modelo.fundo, '--cor': modelo.cor }">
    <span class="sr-only">{{ rotuloExemplo }}: {{ modelo.nomeNegocio }}</span>
    <div class="top" aria-hidden="true">
      <span>{{ modelo.nomeNegocio }}</span><span>☰</span>
    </div>
    <div class="img">
      <img :src="modelo.foto.src" :alt="modelo.foto.alt" :loading="carregamento" decoding="async" />
    </div>
    <p class="tit">{{ modelo.titulo }}</p>
    <div class="tx">
      <div v-for="[item, preco] in modelo.itens" :key="item" class="row">
        <span>{{ item }}</span><strong>{{ preco }}</strong>
      </div>
    </div>
    <div class="cta" aria-hidden="true">{{ modelo.botao }}</div>
  </div>
</template>

<style scoped>
.m {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  font-size: 13.5px;
  line-height: 1.35;
  background: var(--bg);
  color: var(--color-fundo);
}

.top {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 44px 14px 8px;
  font-weight: 700;
  font-size: 13px;
  color: #fff;
}

.img {
  position: relative;
  height: 52%;
  flex: none;
  background: var(--cor);
}

.img img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.img::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(#0005, #0000 40%, #0006);
}

.tit {
  position: absolute;
  left: 14px;
  right: 14px;
  top: calc(52% - 64px);
  z-index: 2;
  color: #fff;
  font: 800 23px/1.02 var(--font-titulo);
  font-stretch: 85%;
  letter-spacing: -0.02em;
}

.tx {
  padding: 12px 14px;
  display: grid;
  gap: 7px;
}

.row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  border-bottom: 1px solid #0001;
  padding-bottom: 6px;
}

.row strong {
  white-space: nowrap;
}

.cta {
  margin: auto 14px 16px;
  border-radius: 999px;
  text-align: center;
  padding: 11px;
  font-weight: 700;
  color: #fff;
  background: var(--cor);
}

/* Versão miniatura, usada nos cards de modelo. */
.mini .m {
  font-size: 6px;
}

.mini .top {
  padding: 18px 7px 4px;
  font-size: 7px;
}

.mini .tit {
  font-size: 11px;
  top: calc(52% - 32px);
  left: 7px;
  right: 7px;
}

.mini .tx {
  padding: 6px 7px;
  gap: 3px;
}

.mini .cta {
  margin: auto 7px 8px;
  padding: 5px;
}
</style>
