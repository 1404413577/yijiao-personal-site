import '@fontsource-variable/noto-sans-sc'
import '@fontsource-variable/manrope'
import './assets/styles/main.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import reveal from './directives/reveal'
import spotlight from './directives/spotlight'
import { useSiteStore } from './stores/site'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.directive('reveal', reveal)
app.directive('spotlight', spotlight)

const site = useSiteStore(pinia)

Promise.all([site.init(), router.isReady()]).finally(() => {
  app.mount('#app')
})
