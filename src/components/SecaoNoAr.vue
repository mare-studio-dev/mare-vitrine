<script setup lang="ts">
import { ref } from "vue";
import type { Trabalho, VitrineConfig } from "../tipos";
import CasoDestaque from "./CasoDestaque.vue";

defineProps<{
  trabalhos: Trabalho[];
  textos: VitrineConfig["noAr"];
}>();
const emit = defineEmits<{ focar: [slug: string | null] }>();

/** Só uma linha fica aberta por vez. */
const aberto = ref<string | null>(null);

function alternar(slug: string) {
  aberto.value = aberto.value === slug ? null : slug;
}

/** Só limpa o foco quando ele sai da lista inteira, não ao passar de uma linha para outra. */
function saiuDaLista(e: FocusEvent) {
  const lista = e.currentTarget as HTMLElement;
  if (!(e.relatedTarget instanceof Node) || !lista.contains(e.relatedTarget))
    emit("focar", null);
}
</script>

<template>
  <section id="no-ar" class="faixa">
    <div class="conteudo">
      <h2>{{ textos.titulo }}</h2>
      <p class="sub">{{ textos.subtitulo }}</p>
      <ul
        class="trabalhos"
        @mouseleave="emit('focar', null)"
        @focusout="saiuDaLista"
      >
        <li
          v-for="t in trabalhos"
          :key="t.slug"
          class="trabalho"
          :class="{ aberta: aberto === t.slug }"
          @mouseenter="emit('focar', t.slug)"
          @focusin="emit('focar', t.slug)"
        >
          <h3 class="cabeca">
            <button
              type="button"
              class="linha"
              :aria-expanded="aberto === t.slug"
              :aria-controls="`no-ar-${t.slug}`"
              @click="alternar(t.slug)"
            >
              <img
                class="mini"
                :src="t.miniatura.src"
                alt=""
                :width="t.miniatura.largura"
                :height="t.miniatura.altura"
                loading="lazy"
                decoding="async"
              />
              <span class="nome">{{ t.nome }}</span>
              <span class="tipo" :class="t.tipo">{{ textos.rotulos[t.tipo] }}</span>
              <span class="segmento">{{ t.segmento }}</span>
              <span class="mais" aria-hidden="true"></span>
              <span class="so-leitor">{{ textos.abrir }}</span>
            </button>
          </h3>
          <div
            v-if="aberto === t.slug"
            :id="`no-ar-${t.slug}`"
            class="painel"
            role="region"
            :aria-label="t.nome"
          >
            <CasoDestaque v-if="t.caso" :caso="t.caso" />
            <article v-else-if="t.projeto" class="projeto">
              <img
                :src="t.projeto.imagem.src"
                :alt="t.projeto.imagem.alt"
                :width="t.projeto.imagem.largura"
                :height="t.projeto.imagem.altura"
                loading="lazy"
                decoding="async"
              />
              <p>
                {{ t.projeto.descricao
                }}<template v-if="t.projeto.contexto"
                  >{{ " " }}<em>{{ t.projeto.contexto }}</em></template
                >
              </p>
            </article>
            <div v-else class="modelo">
              <img
                :src="t.miniatura.src"
                :alt="t.miniatura.alt"
                :width="t.miniatura.largura"
                :height="t.miniatura.altura"
                loading="lazy"
                decoding="async"
              />
              <RouterLink class="ver-modelo" :to="`/modelos/${t.slug}`">{{
                textos.verModelo
              }}</RouterLink>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.sub {
  margin-top: 12px;
  max-width: 52ch;
}

.trabalhos {
  list-style: none;
  margin: 40px 0 0;
  padding: 0;
  border-top: 1px solid var(--color-linha);
}

.trabalho {
  border-bottom: 1px solid var(--color-linha);
}

.trabalho.aberta {
  border-bottom-color: var(--color-mare);
}

.cabeca {
  margin: 0;
  font: inherit;
}

/* Linha: miniatura, nome, rótulo, segmento e o "+". */
.linha {
  display: grid;
  grid-template-columns: 56px 1fr auto;
  grid-template-areas:
    "mini nome mais"
    "mini tipo mais"
    "mini segmento mais";
  align-items: center;
  gap: 2px 16px;
  width: 100%;
  min-height: 72px;
  padding: 16px 0;
  background: none;
  border: 0;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.linha:focus-visible {
  outline: 3px solid var(--foco, var(--color-mare));
  outline-offset: 2px;
  border-radius: 8px;
}

.mini {
  grid-area: mini;
  width: 56px;
  height: 56px;
  object-fit: cover;
  object-position: top;
  border-radius: 12px;
  border: 1px solid var(--color-linha);
}

.nome {
  grid-area: nome;
  font: 700 clamp(26px, 5vw, 32px) / 1.1 var(--font-titulo);
  font-stretch: 85%;
}

.tipo {
  grid-area: tipo;
  justify-self: start;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-mare-texto);
}

.tipo.cliente {
  background: var(--color-boia);
  color: var(--color-fundo);
  padding: 2px 10px;
  border-radius: 999px;
}

.segmento {
  grid-area: segmento;
  font-size: 16px;
  opacity: 0.75;
}

.mais {
  grid-area: mais;
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 2px solid currentColor;
  transition: transform 0.2s ease;
}

.mais::before,
.mais::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 16px;
  height: 2px;
  margin: -1px 0 0 -8px;
  background: currentColor;
}

.mais::after {
  transform: rotate(90deg);
}

/* Aberta: o "+" gira e vira um "x". */
.aberta .mais {
  transform: rotate(45deg);
  background: var(--color-boia);
  border-color: var(--color-boia);
  color: var(--color-fundo);
}

.so-leitor {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.painel {
  padding: 8px 0 48px;
  animation: entra 0.25s ease both;
}

@keyframes entra {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
}

.projeto img,
.modelo img {
  display: block;
  width: 100%;
  max-width: 720px;
  height: auto;
  border-radius: 14px;
  border: 1px solid var(--color-linha);
  box-shadow: 0 30px 60px -36px #0a253066;
}

.projeto p {
  margin-top: 20px;
  max-width: 52ch;
}

em {
  font-style: normal;
  color: var(--color-mare-texto);
  font-weight: 600;
}

.modelo img {
  max-width: 320px;
}

.ver-modelo {
  display: inline-block;
  margin-top: 20px;
  color: var(--color-mare-texto);
  font-weight: 600;
  text-underline-offset: 3px;
}

@media (min-width: 1024px) {
  .linha {
    grid-template-columns: 72px minmax(0, 1.4fr) 140px minmax(0, 1fr) 44px;
    grid-template-areas: "mini nome tipo segmento mais";
    gap: 0 32px;
    padding: 20px 0;
  }

  .mini {
    width: 72px;
    height: 72px;
  }

  .nome {
    font-size: clamp(32px, 3.2vw, 44px);
  }

  .tipo {
    justify-self: start;
  }

  .painel {
    padding-left: 104px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mais {
    transition: none;
  }

  .painel {
    animation: none;
  }
}
</style>
