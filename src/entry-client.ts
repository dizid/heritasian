import { createApp, createSSRApp } from 'vue'
import { createHead } from '@unhead/vue/client'
import App from './App.vue'
import { createClientRouter } from './router'
import { PAGE_STATE, PAGE_STATE_ID } from './lib/pageState'
import type { PageState } from './lib/pageState'
import './assets/main.css'

// Hydrate the prerendered HTML only when it was built for exactly this URL.
// Fallback pages and filtered URLs (?country=TH) are rendered from scratch.
const stateJson = document.getElementById(PAGE_STATE_ID)?.textContent
const state: PageState | undefined = stateJson ? JSON.parse(stateJson) : undefined
const canHydrate = state?.path === window.location.pathname && !window.location.search

const app = canHydrate ? createSSRApp(App) : createApp(App)
if (state) app.provide(PAGE_STATE, state)
const head = createHead()
const router = createClientRouter()
app.use(head)
app.use(router)

// Wait for router to be ready before mounting — ensures async components are loaded
// and hydration matches the server-rendered HTML
router.isReady().then(() => {
  app.mount('#app')
})
