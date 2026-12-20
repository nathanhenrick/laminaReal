import AOS from 'aos'
import 'aos/dist/aos.css'

export default defineNuxtPlugin((nuxtApp) => {
  const reduzir = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  AOS.init({
    duration: 1000,
    easing: 'ease-out-back',
    once: false,
    mirror: true,
    offset: 100,
    disable: reduzir,
  })

  // Páginas novas e dados que chegam depois mudam a altura: recalcula as posições.
  nuxtApp.hook('page:finish', () => {
    setTimeout(() => AOS.refreshHard(), 100)
  })
})
