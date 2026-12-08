import { createRouter, createWebHistory } from 'vue-router'
import { config } from './config'
import { metaDaRota } from './lib/seo'
import { aplicarMeta } from './lib/seoNavegador'
import HomeView from './views/HomeView.vue'

const reduzirMovimento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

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
    { path: '/:caminho(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, _from, salvo) {
    if (salvo) return salvo
    if (to.hash) return { el: to.hash, behavior: reduzirMovimento() ? 'instant' : 'smooth' }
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

export default router
