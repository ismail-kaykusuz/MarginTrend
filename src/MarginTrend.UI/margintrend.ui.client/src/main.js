import { createApp } from 'vue'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import App from './App.vue'
import router from './router'
import { setupAuth401Handler } from './composables/useAuth.js'
import MtAura from './theme/mtAura.js'

import 'primeicons/primeicons.css'
import '../public/css/margintrend-shell.css'
import '../public/css/styles.css'
import '../public/css/page-css/page.css'

setupAuth401Handler(() => {
  router.push('/login')
})

// Monaco editor icin worker (ileride kod editoru gerekirse)
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker'
self.MonacoEnvironment = {
  getWorker(_, label) {
    if (label === 'typescript' || label === 'javascript') return new tsWorker()
    return new editorWorker()
  }
}

const originalFetch = window.fetch
window.fetch = async function () {
  const response = await originalFetch.apply(this, arguments)
  if (response.status === 401) {
    window.dispatchEvent(new Event('unauthorized'))
  }
  return response
}

const app = createApp(App)

app.use(router)
app.use(PrimeVue, {
  theme: {
    preset: MtAura,
    options: {
      prefix: 'p',
      darkModeSelector: 'system',
      cssLayer: false
    }
  }
})
app.use(ToastService)

app.mount('#app')
