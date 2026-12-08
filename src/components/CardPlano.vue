<script setup lang="ts">
import type { Plano } from '../tipos'

defineProps<{ plano: Plano }>()
</script>

<template>
  <div class="plano" :class="{ destaque: plano.destaque }">
    <h3>
      {{ plano.nome }}<span v-if="plano.selo" class="selo">{{ plano.selo }}</span>
    </h3>
    <p class="descricao">{{ plano.descricao }}</p>
    <p class="preco">
      <span v-if="plano.prefixoPreco">{{ plano.prefixoPreco }} </span>{{ plano.preco }}
    </p>
    <p class="prazo">{{ plano.prazo }}</p>
  </div>
</template>

<style scoped>
.plano {
  border-bottom: 1px solid #ffffff40;
  padding: 28px 0;
  display: grid;
  gap: 8px 32px;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
}

.descricao {
  font-size: 18px;
  max-width: 46ch;
}

.destaque {
  background: var(--color-espuma);
  color: var(--color-fundo);
  --foco: var(--color-mare);
  border-radius: 24px;
  padding: 28px;
  margin: 12px calc(-1 * min(28px, var(--gr)));
  border-bottom: 0;
}

.selo {
  display: inline-block;
  vertical-align: middle;
  background: var(--color-boia);
  color: var(--color-fundo);
  font: 700 14px var(--font-texto);
  letter-spacing: 0;
  padding: 4px 12px;
  border-radius: 999px;
  margin-left: 6px;
}

.preco {
  font: 750 clamp(36px, 4vw, 52px) / 1 var(--font-titulo);
  font-stretch: 85%;
  white-space: nowrap;
}

.preco span {
  display: block;
  font: 500 16px var(--font-texto);
}

.prazo {
  font-size: 16px;
  opacity: 0.75;
}

@media (min-width: 820px) {
  .plano {
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.3fr) auto;
  }

  h3 {
    grid-row: 1 / 3;
  }

  .preco {
    text-align: right;
    grid-row: 1 / 3;
    grid-column: 3;
  }

  .prazo {
    grid-column: 2;
  }
}
</style>
