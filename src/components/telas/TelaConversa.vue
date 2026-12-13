<script setup lang="ts">
import { computed } from 'vue'
import type { MensagemConversa, VitrineConfig } from '../../tipos'

// Conversa de WhatsApp dentro do celular. O passo N mostra as mensagens dos passos 0 a N;
// -1 é a parada final, só com o pedido de prévia.
const props = defineProps<{ passo: number; textos: VitrineConfig['viajante']['conversa']; nome?: string }>()

const mensagens = computed<MensagemConversa[]>(() =>
  props.passo < 0 ? [props.textos.previa] : props.textos.passos.slice(0, props.passo + 1).flat(),
)
</script>

<template>
  <div class="tela-conversa">
    <div class="topo" aria-hidden="true">
      <span class="foto">{{ (nome ?? 'M').charAt(0) }}</span>
      <strong>{{ nome ?? 'Maré Studio' }}</strong>
    </div>
    <ol class="fio">
      <li v-for="(m, i) in mensagens" :key="`${passo}-${i}`" class="balao" :class="m.de">
        {{ m.texto }}
      </li>
    </ol>
  </div>
</template>

<style scoped>
.tela-conversa {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  background: var(--color-espuma);
  color: var(--color-fundo);
  font-size: 13.5px;
  line-height: 1.35;
}

.topo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 44px 14px 10px;
  background: var(--color-babitonga);
  color: #fff;
}

.foto {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--color-mare);
  font-weight: 700;
}

.fio {
  list-style: none;
  margin: 0;
  padding: 14px 12px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 8px;
  flex: 1;
  min-height: 0;
}

.balao {
  max-width: 82%;
  padding: 8px 11px;
  border-radius: 14px;
}

.cliente {
  align-self: flex-end;
  background: var(--color-mare);
  color: #fff;
  border-bottom-right-radius: 4px;
}

.nos {
  align-self: flex-start;
  background: #fff;
  border: 1px solid var(--color-linha);
  border-bottom-left-radius: 4px;
}
</style>
