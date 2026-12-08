import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'

const reduzirMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/', name: 'home', component: HomeView }],
  scrollBehavior(to, _from, salvo) {
    if (salvo) return salvo
    if (to.hash) return { el: to.hash, behavior: reduzirMovimento() ? 'instant' : 'smooth' }
    return { top: 0 }
  },
})

export default router
