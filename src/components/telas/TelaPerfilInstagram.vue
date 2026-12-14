<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { RespostaInstagram } from '../../lib/instagram'
import type { VitrineConfig } from '../../tipos'

// Perfil do Instagram dentro do celular: cabeçalho, o Reel em destaque e a grade do resto.
// Os links ficam fora do Tab (tabindex -1): o teclado usa a lista so-leitor da SecaoInstagram.
const props = defineProps<{ dados: RespostaInstagram; textos: Pick<VitrineConfig['instagram'], 'rotuloReel' | 'rotuloPost' | 'rotuloContagemUm' | 'rotuloContagemVarios'> }>()

const emit = defineEmits<{ /** Todas as imagens falharam: o celular sai de cena como se não houvesse dados. */ vazio: [] }>()

// Imagem que falha some, nunca fica quebrada (como os `falhas` da SecaoInstagram).
/** Posts cuja imagem (da grade ou capa do Reel) falhou: saem de vez. */
const falhas = ref<Set<string>>(new Set())
/** Reels cujo vídeo falhou: perdem o destaque e ficam na grade pela capa. */
const videosFalhos = ref<Set<string>>(new Set())
const avatarFalhou = ref(false)

const posts = computed(() => props.dados.posts.filter((p) => !falhas.value.has(p.id)))
// O primeiro Reel que tem vídeo, onde estiver; sem vídeo, o post fica na grade como imagem.
const destaque = computed(
  () => posts.value.find((p) => p.tipo === 'video' && p.video && !videosFalhos.value.has(p.id)) ?? null,
)
const grade = computed(() => posts.value.filter((p) => p !== destaque.value))
const inicial = computed(() => props.dados.perfil.usuario.charAt(0).toUpperCase())

function falhou(id: string) {
  falhas.value = new Set(falhas.value).add(id)
}

function videoFalhou(id: string) {
  videosFalhos.value = new Set(videosFalhos.value).add(id)
}

watch(
  () => posts.value.length,
  (n) => {
    if (n === 0) emit('vazio')
  },
)

/** Sobra de 1 ou 2 posts na última linha: as células se esticam, sem buraco. */
function classe(i: number): string {
  const resto = grade.value.length % 3
  const ultimas = grade.value.length - i
  if (resto === 1 && ultimas === 1) return 'larga'
  if (resto === 2 && ultimas <= 2) return 'meia'
  return ''
}

const video = ref<HTMLVideoElement | null>(null)
let observador: IntersectionObserver | null = null

onMounted(() => {
  // Sem IntersectionObserver (jsdom, navegador antigo), o vídeo fica parado na capa.
  if (!video.value || typeof IntersectionObserver === 'undefined') return
  observador = new IntersectionObserver(([e]) => {
    const v = video.value
    if (!v) return
    if (e.isIntersecting) v.play?.()?.catch?.(() => {})
    else v.pause?.()
  })
  observador.observe(video.value)
})

onBeforeUnmount(() => observador?.disconnect())
</script>

<template>
  <div class="tela-ig">
    <header class="cab">
      <span class="avatar">
        <img
          v-if="dados.perfil.foto && !avatarFalhou"
          :src="dados.perfil.foto"
          alt=""
          referrerpolicy="no-referrer"
          @error="avatarFalhou = true"
        />
        <template v-else>{{ inicial }}</template>
      </span>
      <div>
        <strong>@{{ dados.perfil.usuario }}</strong>
        <span class="total">{{ dados.perfil.totalPosts }}
          {{ dados.perfil.totalPosts === 1 ? textos.rotuloContagemUm : textos.rotuloContagemVarios }}</span>
      </div>
    </header>
    <a
      v-if="destaque"
      class="reel"
      :href="destaque.link"
      target="_blank"
      rel="noopener"
      tabindex="-1"
      :aria-label="destaque.legenda || textos.rotuloReel"
    >
      <!-- A capa vai num <img> atrás do vídeo: o poster do <video> não avisa quando falha. -->
      <img
        class="capa"
        :src="destaque.imagem"
        alt=""
        decoding="async"
        referrerpolicy="no-referrer"
        @error="falhou(destaque.id)"
      />
      <video
        ref="video"
        :src="destaque.video"
        muted
        loop
        playsinline
        preload="none"
        @error="videoFalhou(destaque.id)"
      />
      <span class="selo">{{ textos.rotuloReel }}</span>
    </a>
    <ul v-if="grade.length" class="grade">
      <li v-for="(p, i) in grade" :key="p.id" :class="classe(i)">
        <a
          :href="p.link"
          target="_blank"
          rel="noopener"
          tabindex="-1"
          :aria-label="p.legenda || textos.rotuloPost"
        >
          <img
            :src="p.imagem"
            alt=""
            loading="lazy"
            decoding="async"
            referrerpolicy="no-referrer"
            @error="falhou(p.id)"
          />
        </a>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.tela-ig {
  position: absolute;
  inset: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: none;
  background: var(--color-fundo);
  color: #fff;
  padding: 44px 0 0;
  font-size: 13.5px;
  line-height: 1.3;
}

.tela-ig::-webkit-scrollbar {
  display: none;
}

.cab {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px 12px;
}

.cab > div {
  display: grid;
}

.total {
  opacity: 0.7;
  font-size: 12px;
}

.avatar {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--color-mare);
  font: 700 19px var(--font-titulo);
  border: 2px solid var(--color-boia);
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.reel {
  position: relative;
  display: block;
  aspect-ratio: 4 / 5;
  margin-bottom: 2px;
  background: var(--color-babitonga);
}

.reel video,
.reel .capa {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.selo {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--color-boia);
  color: var(--color-fundo);
  font-weight: 700;
  font-size: 11px;
}

.grade {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 2px;
}

.grade li {
  grid-column: span 2;
  aspect-ratio: 1;
}

.grade li.meia {
  grid-column: span 3;
}

.grade li.larga {
  grid-column: span 6;
  aspect-ratio: 4 / 5;
}

.grade a,
.grade img {
  display: block;
  width: 100%;
  height: 100%;
}

.grade img {
  object-fit: cover;
  background: var(--color-babitonga);
}
</style>
