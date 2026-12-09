import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { iniciarAnalytics } from './lib/analytics'
import { capturarOrigem } from './lib/whatsapp'
import router from './router'

// Guarda de onde a pessoa veio (?ref=, utm) antes de qualquer navegação interna.
capturarOrigem(location.href)

// Ponto único do analytics: hoje o Cloudflare Web Analytics vem do painel do Pages e não usa isto;
// quando entrar o Plausible, passe aqui a função de envio (ver lib/analytics.ts).
iniciarAnalytics()

// Monta só com a rota resolvida. As páginas de modelos são carregadas sob demanda: montar
// antes desenhava o rodapé no topo da tela e depois empurrava ele para baixo (CLS alto).
const app = createApp(App).use(router)
router.isReady().then(() => app.mount('#app'))
