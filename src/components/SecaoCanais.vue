<script setup lang="ts">
import { linkWhatsApp } from "../lib/whatsapp";
import type { VitrineConfig } from "../tipos";

const props = defineProps<{
  planos: VitrineConfig["planos"];
  ativo: number | null;
  /** Número do WhatsApp (config.whatsapp.numero), vindo da página. */
  numeroWhatsApp: string;
}>();
const emit = defineEmits<{ focar: [indice: number | null] }>();

const link = (nome: string) =>
  linkWhatsApp(props.numeroWhatsApp, `Oi! Quero saber mais sobre ${nome}.`);

/** Só limpa o foco quando ele sai da lista inteira, não ao passar de uma linha para outra. */
function saiuDaLista(e: FocusEvent) {
  const lista = e.currentTarget as HTMLElement;
  if (!(e.relatedTarget instanceof Node) || !lista.contains(e.relatedTarget))
    emit("focar", null);
}
</script>

<template>
  <section id="precos" class="faixa escura">
    <div class="conteudo">
      <h2>{{ planos.titulo }}</h2>
      <ul
        class="canais"
        @mouseleave="emit('focar', null)"
        @focusout="saiuDaLista"
      >
        <li
          v-for="(plano, i) in planos.itens"
          :key="plano.nome"
          class="canal"
          :class="{ destaque: plano.destaque, ativo: ativo === i }"
          :aria-current="ativo === i ? 'true' : undefined"
          @mouseenter="emit('focar', i)"
          @focusin="emit('focar', i)"
        >
          <a
            :href="link(plano.nome)"
            target="_blank"
            rel="noopener"
            class="linha"
          >
            <span class="rotulo"
              >{{ planos.rotuloCanal }}
              {{ String(i + 1).padStart(2, "0") }}</span
            >
            <span class="nome">
              {{ plano.nome
              }}<span v-if="plano.selo" class="selo">{{ plano.selo }}</span>
            </span>
            <span class="descricao">{{ plano.descricao }}</span>
            <span class="prazo">{{ plano.prazo }}</span>
            <span class="preco">
              <span v-if="plano.prefixoPreco" class="prefixo">{{
                plano.prefixoPreco
              }}</span>
              {{ plano.preco }}
            </span>
          </a>
        </li>
      </ul>
      <p class="extras">{{ planos.extras }}</p>
    </div>
  </section>
</template>

<style scoped>
.canais {
  list-style: none;
  margin: 48px 0 0;
  padding: 0;
  display: grid;
  gap: 16px;
}

/* Abaixo de 1024px: cartões. */
.canal {
  border: 1px solid #ffffff40;
  border-radius: 24px;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease;
}

.linha {
  display: grid;
  gap: 8px;
  padding: 24px;
  color: inherit;
  text-decoration: none;
  border-radius: 24px;
}

.linha:focus-visible {
  outline: 3px solid var(--color-boia);
  outline-offset: 2px;
}

.rotulo {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.7;
}

.nome {
  font: 700 clamp(28px, 6vw, 36px) / 1.05 var(--font-titulo);
  font-stretch: 85%;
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
  margin-left: 10px;
}

.descricao {
  font-size: 18px;
  max-width: 46ch;
}

.prazo {
  font-size: 16px;
  opacity: 0.75;
}

.preco {
  font: 700 clamp(32px, 7vw, 44px) / 1 var(--font-titulo);
  font-stretch: 85%;
  white-space: nowrap;
  margin-top: 8px;
}

.prefixo {
  display: block;
  font: 500 16px var(--font-texto);
}

.canal.destaque {
  background: var(--color-espuma);
  color: var(--color-fundo);
  border-color: var(--color-espuma);
}

.canal.destaque .linha:focus-visible {
  outline-color: var(--color-mare);
}

.canal.ativo {
  border-color: var(--color-boia);
  background: #ffffff14;
}

.canal.destaque.ativo {
  background: var(--color-espuma);
  box-shadow: 0 0 0 3px var(--color-boia);
}

.extras {
  margin-top: 32px;
  font-size: 18px;
  max-width: 64ch;
  opacity: 0.9;
}

/* Lista a partir de 1024px. */
@media (min-width: 1024px) {
  .canais {
    gap: 0;
    border-top: 1px solid #ffffff40;
  }

  .canal {
    border: 0;
    border-bottom: 1px solid #ffffff40;
    border-radius: 0;
  }

  .linha {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr) auto;
    grid-template-areas:
      "rotulo rotulo preco"
      "nome descricao preco"
      "nome prazo preco";
    align-items: center;
    gap: 4px 40px;
    padding: 32px 0;
    border-radius: 0;
  }

  .rotulo {
    grid-area: rotulo;
  }

  .nome {
    grid-area: nome;
    font-size: clamp(40px, 4.4vw, 60px);
  }

  .descricao {
    grid-area: descricao;
  }

  .prazo {
    grid-area: prazo;
  }

  .preco {
    grid-area: preco;
    text-align: right;
    margin-top: 0;
    font-size: clamp(36px, 4vw, 52px);
  }

  .canal.ativo {
    background: #ffffff14;
    border-color: #ffffff40;
    box-shadow: inset 4px 0 0 var(--color-boia);
  }

  .canal.ativo .linha {
    padding-left: 24px;
    padding-right: 24px;
  }

  .canal.destaque {
    border-radius: 24px;
    margin: 12px -28px;
    border-bottom: 0;
  }

  .canal.destaque .linha {
    padding: 28px;
  }

  .canal.destaque.ativo {
    box-shadow: 0 0 0 3px var(--color-boia);
  }

  .linha {
    transition: padding 0.2s ease;
  }
}

@media (prefers-reduced-motion: reduce) {
  .canal,
  .linha {
    transition: none;
  }
}
</style>
