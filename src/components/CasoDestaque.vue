<script setup lang="ts">
import type { Caso } from '../tipos'

defineProps<{ caso: Caso; invertido?: boolean }>()
</script>

<template>
  <div class="caso" :class="{ invertido }">
    <div>
      <h3>{{ caso.nome }}</h3>
      <p class="lede">{{ caso.descricao }}</p>
      <ul>
        <li v-for="item in caso.itens" :key="item">{{ item }}</li>
      </ul>
      <p class="src">
        {{ caso.legenda
        }}<a v-if="caso.link" :href="caso.link.url" target="_blank" rel="noopener">{{ caso.link.texto }}</a
        ><template v-if="caso.link">.</template>
      </p>
    </div>
    <div class="shots">
      <img
        class="desk"
        :src="caso.imagens.desktop.src"
        :alt="caso.imagens.desktop.alt"
        :width="caso.imagens.desktop.largura"
        :height="caso.imagens.desktop.altura"
        loading="lazy"
        decoding="async"
      />
      <div class="aparelho">
        <div class="tela" :style="{ background: caso.imagens.fundoCelular }">
          <img
            :src="caso.imagens.celular.src"
            :alt="caso.imagens.celular.alt"
            :width="caso.imagens.celular.largura"
            :height="caso.imagens.celular.altura"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.caso {
  display: grid;
  gap: 40px;
  margin-top: 40px;
  align-items: center;
}

.caso + .caso {
  margin-top: clamp(64px, 8vw, 112px);
}

h3 {
  font-size: clamp(32px, 3.6vw, 48px);
}

.lede {
  margin-top: 14px;
}

ul {
  list-style: none;
  padding: 0;
  margin: 24px 0 0;
  display: grid;
  gap: 10px;
  max-width: 46ch;
}

li {
  padding-left: 28px;
  position: relative;
}

/* Marcador em forma de onda pequena. */
li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.6em;
  width: 16px;
  height: 6px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 6'%3E%3Cpath d='M0 3q4-4 8 0t8 0' fill='none' stroke='%231F7A8C' stroke-width='2'/%3E%3C/svg%3E")
    no-repeat;
}

.src {
  font-size: 16px;
  color: var(--color-mare-texto);
  margin-top: 20px;
}

.src a {
  color: inherit;
  text-underline-offset: 3px;
}

.shots {
  position: relative;
  padding: 0 0 12% 0;
}

.desk {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 14px;
  border: 1px solid var(--color-linha);
  box-shadow: 0 30px 60px -30px #0a253066;
}

.aparelho {
  position: absolute;
  right: 4%;
  bottom: 0;
  width: min(34%, 210px);
  aspect-ratio: 9 / 19;
  background: #0b1d24;
  border-radius: 32px;
  padding: 7px;
  box-shadow:
    0 40px 80px -30px #0a2530cc,
    inset 0 0 0 2px #ffffff22;
}

.aparelho::before {
  content: "";
  position: absolute;
  top: 13px;
  left: 50%;
  width: 48px;
  height: 14px;
  margin-left: -24px;
  background: #0b1d24;
  border-radius: 20px;
  z-index: 2;
}

.tela {
  height: 100%;
  border-radius: 26px;
  overflow: hidden;
  background: #fbf6ee;
}

.tela img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}

/* No celular, só o print do celular. */
@media (max-width: 600px) {
  .shots {
    padding: 0;
    display: grid;
    place-items: center;
  }

  .desk {
    display: none;
  }

  .aparelho {
    position: relative;
    right: auto;
    width: min(64vw, 250px);
  }
}

@media (min-width: 900px) {
  .caso {
    grid-template-columns: 0.8fr 1.2fr;
  }

  .caso.invertido {
    grid-template-columns: 1.2fr 0.8fr;
  }

  .caso.invertido > .shots {
    order: -1;
  }
}
</style>
