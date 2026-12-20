import { iconeDoServico } from '~/utils/servicos'
import { BARBEIROS_PADRAO, EMPRESA_PADRAO, SERVICOS_PADRAO, TEXTOS_PADRAO } from '~/data/padrao'
import type { Barbeiro, Empresa, Servico, Textos } from '~/types'

async function ler<T>(recurso: string): Promise<T | null> {
  try {
    return await $fetch<T>(`/bff/publico/${recurso}`, { timeout: 5000, retry: 0 })
  } catch {
    return null
  }
}

const ordenar = <T extends { ordem?: number; ativo?: boolean }>(lista: T[]) =>
  lista.filter((item) => item.ativo !== false).sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0))

/** Dados públicos do site. Se a API cair, ficam os valores padrão (app/data/padrao.ts). */
const loja = defineStore('site', {
  state: () => ({
    empresa: { ...EMPRESA_PADRAO } as Empresa,
    servicos: [...SERVICOS_PADRAO] as Servico[],
    barbeiros: [...BARBEIROS_PADRAO] as Barbeiro[],
    textos: { ...TEXTOS_PADRAO } as Textos,
    carregado: false,
    carregando: false,
  }),
  actions: {
    async carregar() {
      if (this.carregado || this.carregando) return
      this.carregando = true

      const [empresa, servicos, barbeiros, textos] = await Promise.all([
        ler<Partial<Empresa>>('empresa'),
        ler<Servico[]>('servicos'),
        ler<Barbeiro[]>('barbeiros'),
        ler<Textos>('textos'),
      ])

      if (empresa) {
        // Campo vazio na API não apaga o padrão.
        const cheios = Object.fromEntries(Object.entries(empresa).filter(([, v]) => v !== null && v !== ''))
        this.empresa = { ...EMPRESA_PADRAO, ...cheios }
      }
      if (Array.isArray(servicos) && servicos.length) {
        this.servicos = ordenar(servicos).map((s, i) => ({ ...s, icone: s.icone ?? iconeDoServico(s.nome, i) }))
      }
      if (Array.isArray(barbeiros) && barbeiros.length) {
        // Sem foto enviada, usa a foto da prévia do barbeiro de mesmo nome.
        const reserva = (nome: string) => BARBEIROS_PADRAO.find((b) => b.nome === nome)?.foto_url ?? null
        this.barbeiros = ordenar(barbeiros).map((b) => ({ ...b, foto_url: b.foto_url || reserva(b.nome) }))
      }
      if (textos && !Array.isArray(textos)) this.textos = { ...TEXTOS_PADRAO, ...textos }

      this.carregado = true
      this.carregando = false
    },
    invalidar() {
      this.carregado = false
    },
  },
})

export { loja as useSiteStore }
