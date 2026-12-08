import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { iniciarAnalytics } from './lib/analytics'
import { capturarOrigem } from './lib/whatsapp'
import router from './router'

// Guarda de onde a pessoa veio (?ref=, utm) antes de qualquer navegação interna.
capturarOrigem(location.href)

// Ponto único do analytics: passe aqui a função de envio da ferramenta escolhida.
iniciarAnalytics()

createApp(App).use(router).mount('#app')
