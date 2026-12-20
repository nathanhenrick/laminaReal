import Vue3Toastify from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(Vue3Toastify, { theme: 'dark', position: 'top-right', hideProgressBar: true, autoClose: 3500 })
})
