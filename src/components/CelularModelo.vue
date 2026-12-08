<script setup lang="ts">
import { onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import type { ModeloExemplo } from '../tipos'
import LinhaMare from './LinhaMare.vue'
import TelaModelo from './TelaModelo.vue'

const props = withDefaults(
  defineProps<{
    modelo: ModeloExemplo
    rotuloExemplo: string
    reduzirMovimento?: boolean
    tamanho?: 'grande' | 'mini'
  }>(),
  { reduzirMovimento: false, tamanho: 'grande' },
)

const emit = defineEmits<{ ocupado: [boolean] }>()

/** Quando a água cobre a tela e o conteúdo troca. */
const TEMPO_TROCA_MS = 680
/** Quanto a água leva para descer depois da troca. */
const TEMPO_DESCIDA_MS = 650

const exibido = shallowRef(props.modelo)
const cobrindo = ref(false)
let ocupado = false
const timers: number[] = []

watch(
  () => props.modelo,
  (novo) => {
    if (novo === exibido.value || ocupado) return
    if (props.reduzirMovimento) {
      exibido.value = novo
      return
    }
    ocupado = true
    emit('ocupado', true)
    cobrindo.value = true
    timers.push(
      window.setTimeout(() => {
        exibido.value = novo
        cobrindo.value = false
        timers.push(
          window.setTimeout(() => {
            ocupado = false
            emit('ocupado', false)
          }, TEMPO_DESCIDA_MS),
        )
      }, TEMPO_TROCA_MS),
    )
  },
)

onBeforeUnmount(() => timers.forEach((t) => clearTimeout(t)))
</script>

<template>
  <div class="phone" :class="tamanho">
    <div class="scr" aria-live="polite">
      <TelaModelo :key="exibido.nomeNegocio" :modelo="exibido" :rotulo-exemplo="rotuloExemplo"
        :carregamento="tamanho === 'grande' ? 'eager' : 'lazy'"
      />
      <div class="tide" :class="{ cover: cobrindo }">
        <!-- A onda só desliza enquanto aparece (durante a troca). -->
        <LinhaMare class="onda" :animada="!reduzirMovimento && cobrindo" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.phone {
  position: relative;
  width: var(--largura-celular, 280px);
  aspect-ratio: 9 / 19;
  background: #0b1d24;
  border-radius: 44px;
  padding: 10px;
  box-shadow:
    0 40px 80px -30px #0a2530cc,
    inset 0 0 0 2px #ffffff22;
}

/* A ilha da câmera. */
.phone::before {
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

/* A água fica dentro da tela: overflow e isolation impedem que passe da moldura. */
.scr {
  position: relative;
  height: 100%;
  border-radius: 34px;
  overflow: hidden;
  background: #fff;
  isolation: isolate;
}

.tide {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 0;
  z-index: 5;
  transition: height 0.65s cubic-bezier(0.65, 0, 0.35, 1);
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

/* A crista da onda só aparece enquanto a água cobre a tela. */
.onda {
  position: absolute;
  left: 0;
  right: 0;
  top: -15px;
  opacity: 0;
  transition: opacity 0.15s 0.5s;
}

.tide.cover .onda {
  opacity: 1;
  transition-delay: 0s;
}

.mini {
  width: 132px;
  border-radius: 24px;
  padding: 5px;
  box-shadow: 0 20px 40px -12px #000a;
}

.mini::before {
  display: none;
}

.mini .scr {
  border-radius: 19px;
}

@media (prefers-reduced-motion: reduce) {
  .tide,
  .onda {
    transition: none;
  }
}
</style>
