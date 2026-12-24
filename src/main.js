import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { installOfflineFetchGuard } from './services/offline'

import './styles/main.css'
import './styles/media.css'
import './styles/dark.css'

installOfflineFetchGuard()

const app = createApp(App)

app.use(createPinia())
app.use(router)

// Global error handler
app.config.errorHandler = (err, instance, info) => {
  console.error('Global error:', err, info)
}

// Mount app
app.mount('#app')
