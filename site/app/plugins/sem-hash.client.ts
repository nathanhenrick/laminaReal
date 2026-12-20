// Links de âncora (#agendar, /#topo...) rolam até a seção, mas a URL fica limpa, sem o "#".
export default defineNuxtPlugin(() => {
  const router = useRouter()
  const reduzir = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Clique em link da mesma página: rola sem mexer na URL.
  document.addEventListener(
    'click',
    (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.target === '_blank') return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || !url.hash || url.pathname !== location.pathname) return
      const alvo = document.getElementById(decodeURIComponent(url.hash.slice(1)))
      if (!alvo) return
      e.preventDefault()
      alvo.scrollIntoView({ behavior: reduzir() ? 'auto' : 'smooth', block: 'start' })
    },
    true,
  )

  // Navegação vinda de outra página (ex.: /barbeiros/1 → /#barbeiros): depois de rolar, tira o "#" da barra.
  router.afterEach((to) => {
    if (!to.hash) return
    setTimeout(() => history.replaceState(history.state, '', to.path + location.search), 700)
  })
})
