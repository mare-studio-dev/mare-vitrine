<script setup lang="ts">
import { computed, ref } from 'vue'
import type { RespostaInstagram } from '../lib/instagram'
import type { VitrineConfig } from '../tipos'

const props = defineProps<{
  textos: VitrineConfig['instagram']
  dados: RespostaInstagram | null
  /** "texto": só título, texto e botão (a faixa fica por conta do celular viajante). */
  modo: 'faixa' | 'texto'
}>()

/** Post cuja imagem falhou some sozinho, nunca fica um quadro quebrado. */
const falhas = ref<Set<string>>(new Set())
const posts = computed(() => (props.dados?.posts ?? []).filter((p) => !falhas.value.has(p.id)))

function falhou(id: string) {
  falhas.value = new Set(falhas.value).add(id)
}
</script>

<template>
  <section v-if="dados && (modo === 'texto' || posts.length > 0)" id="instagram" class="faixa instagram">
    <div class="conteudo">
      <h2>{{ textos.titulo }}</h2>
      <p class="sub">{{ textos.texto }}</p>
      <a class="btn seguir" :href="textos.url" target="_blank" rel="noopener">{{ textos.botao }}</a>
      <!-- No desktop os posts aparecem no celular viajante, que é decorativo (aria-hidden, links com
           tabindex -1; só o mouse clica neles): aqui eles continuam ao alcance do teclado e do leitor de tela. -->
      <ul v-if="modo === 'texto'" class="so-leitor" :aria-label="textos.titulo">
        <li v-for="p in posts" :key="p.id">
          <a :href="p.link" target="_blank" rel="noopener">{{ p.legenda || textos.rotuloPost }}</a>
        </li>
      </ul>
    </div>
    <ul v-if="modo === 'faixa'" class="faixa-posts" :aria-label="textos.titulo">
      <li v-for="p in posts" :key="p.id">
        <a class="cartao" :href="p.link" target="_blank" rel="noopener">
          <img
            :src="p.imagem"
            :alt="p.legenda || textos.rotuloPost"
            width="320"
            height="400"
            loading="lazy"
            decoding="async"
            referrerpolicy="no-referrer"
            @error="falhou(p.id)"
          />
          <span v-if="p.tipo === 'video'" class="reel">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
            {{ textos.rotuloReel }}
          </span>
          <span class="so-leitor">{{ textos.rotuloPost }}</span>
        </a>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.sub {
  margin-top: 12px;
  max-width: 52ch;
}

.seguir {
  margin-top: 28px;
  color: var(--color-mare-texto);
}

.seguir:hover {
  background: var(--color-mare-texto);
  color: var(--color-espuma);
}

/* Faixa horizontal: arrasta com o dedo e cada cartão para no início. */
.faixa-posts {
  display: flex;
  gap: 16px;
  list-style: none;
  margin: 40px 0 0;
  padding: 4px var(--gr) 16px var(--g);
  margin-inline: calc(var(--g) * -1) calc(var(--gr) * -1);
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: var(--g);
  overscroll-behavior-x: contain;
}

.faixa-posts li {
  flex: none;
  width: min(72vw, 280px);
  scroll-snap-align: start;
}

.cartao {
  position: relative;
  display: block;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  border-radius: 16px;
  border: 1px solid var(--color-linha);
  background: var(--color-babitonga);
  color: var(--color-espuma);
  box-shadow: 0 30px 60px -36px #0a253066;
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}

.cartao:hover {
  transform: translateY(-4px);
}

.cartao img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.reel {
  position: absolute;
  left: 12px;
  top: 12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px 6px 8px;
  border-radius: 999px;
  background: var(--color-fundo);
  color: var(--color-espuma);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.reel svg {
  width: 18px;
  height: 18px;
  color: var(--color-boia);
}

.so-leitor {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* A lista do modo texto aparece quando o teclado chega nela: foco nunca fica invisível. */
ul.so-leitor {
  list-style: none;
  margin: 0;
  padding: 0;
}

ul.so-leitor:focus-within {
  position: static;
  width: auto;
  height: auto;
  overflow: visible;
  clip-path: none;
  white-space: normal;
  display: grid;
  gap: 8px;
  margin-top: 24px;
}

ul.so-leitor a {
  color: var(--color-mare-texto);
  text-decoration: underline;
}

@media (min-width: 1024px) {
  .faixa-posts li {
    width: 300px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cartao {
    transition: none;
  }

  .cartao:hover {
    transform: none;
  }
}
</style>
