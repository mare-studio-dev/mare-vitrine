import { createRouter, createWebHistory } from 'vue-router'
import { config } from './config'
import { metaDaRota } from './lib/seo'
import { aplicarMeta } from './lib/seoNavegador'
import { instalarTransicaoDePagina } from './lib/transicaoPagina'
import HomeView from './views/HomeView.vue'

const reduzirMovimento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

// O scroll do router usa coordenadas e ignora o scroll-padding-top do CSS: sem esta folga,
// o título da seção fica escondido atrás do cabeçalho fixo.
const folgaCabecalho = () => (document.querySelector('header')?.offsetHeight ?? 64) + 16

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/modelos', name: 'modelos', component: () => import('./views/ModelosView.vue') },
    {
      path: '/modelos/:segmento',
      name: 'segmento',
      component: () => import('./views/SegmentoView.vue'),
      props: true,
    },
    {
      path: '/:caminho(.*)*',
      name: 'nao-encontrada',
      component: () => import('./views/NaoEncontradaView.vue'),
    },
  ],
  scrollBehavior(to, from, salvo) {
    if (salvo) return salvo
    // Vindo de outra página, a troca já é animada: a seção aparece direto no lugar.
    const outraPagina = to.path !== from.path
    if (to.hash)
      return { el: to.hash, top: folgaCabecalho(), behavior: outraPagina || reduzirMovimento() ? 'instant' : 'smooth' }
    return { top: 0 }
  },
})

// Slug que não está no config (link antigo ou digitado errado) vai para a lista de modelos.
// Fica no beforeEach porque o beforeEnter não roda quando só o parâmetro muda.
router.beforeEach((to) => {
  if (to.name === 'segmento' && !config.segmentos.some((s) => s.slug === to.params.segmento)) {
    return { name: 'modelos' }
  }
})

router.afterEach((to) => {
  aplicarMeta(metaDaRota(String(to.name), String(to.params.segmento ?? '')))
})

instalarTransicaoDePagina(router)

export default router
