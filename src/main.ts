import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { capturarOrigem } from './lib/whatsapp'
import router from './router'

// Guarda de onde a pessoa veio (?ref=, utm) antes de qualquer navegação interna.
capturarOrigem(location.href)

createApp(App).use(router).mount('#app')
