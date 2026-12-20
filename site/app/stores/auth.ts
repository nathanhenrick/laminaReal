import type { Usuario } from '~/types'

const CABECALHO = { 'X-Requested-With': 'XMLHttpRequest' }

const loja = defineStore('auth', {
  state: () => ({ usuario: null as Usuario | null }),
  getters: {
    logado: (state) => !!state.usuario,
  },
  actions: {
    async restaurar() {
      if (this.usuario) return
      try {
        const resposta = await $fetch<{ user: Usuario | null }>('/bff/auth/me')
        this.usuario = resposta.user
      } catch {
        this.usuario = null
      }
    },
    async entrar(email: string, senha: string) {
      const resposta = await $fetch<{ user: Usuario | null }>('/bff/auth/login', {
        method: 'POST',
        headers: CABECALHO,
        body: { email, senha },
      })
      this.usuario = resposta.user ?? { email }
    },
    async sair() {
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
