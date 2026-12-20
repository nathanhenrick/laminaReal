import type { Usuario } from '~/types'
import { CHAVE_USUARIO_DEMO } from '~/utils/admin-demo'

const CABECALHO = { 'X-Requested-With': 'XMLHttpRequest' }

const loja = defineStore('auth', {
  state: () => ({ usuario: null as Usuario | null }),
  getters: {
    logado: (state) => !!state.usuario,
  },
  actions: {
    async restaurar() {
      if (this.usuario) return
      if (useRuntimeConfig().public.demoAdmin) {
        if (import.meta.client) this.usuario = JSON.parse(sessionStorage.getItem(CHAVE_USUARIO_DEMO) || 'null')
        return
      }
      try {
        const resposta = await $fetch<{ user: Usuario | null }>('/bff/auth/me')
        this.usuario = resposta.user
      } catch {
        this.usuario = null
      }
    },
    async entrar(email: string, senha: string) {
      if (useRuntimeConfig().public.demoAdmin) {
        this.usuario = { id: 1, nome: 'Visitante', email }
        sessionStorage.setItem(CHAVE_USUARIO_DEMO, JSON.stringify(this.usuario))
        return
      }
      const resposta = await $fetch<{ user: Usuario | null }>('/bff/auth/login', {
        method: 'POST',
        headers: CABECALHO,
        body: { email, senha },
      })
      this.usuario = resposta.user ?? { email }
    },
    async sair() {
      if (useRuntimeConfig().public.demoAdmin) {
        sessionStorage.removeItem(CHAVE_USUARIO_DEMO)
        this.usuario = null
        return
      }
      try {
        await $fetch('/bff/auth/logout', { method: 'POST', headers: CABECALHO })
      } finally {
        this.usuario = null
      }
    },
  },
})

// Exportado assim para o auto-import do Nuxt não confundir "actions" com um export.
export { loja as useAuthStore }
