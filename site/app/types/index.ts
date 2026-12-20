export type IconeServico = 'tesoura' | 'maquina' | 'navalha' | 'pente' | 'pincel' | 'combo'

export const DIAS_SEMANA = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'] as const
export type DiaSemana = (typeof DIAS_SEMANA)[number]
export interface HorarioDia {
  aberto: boolean
  abre?: string | null
  fecha?: string | null
}

/** Formato da API. `nome` é a razão social. */
export interface Empresa {
  nome: string
  cnpj: string | null
  endereco: string | null
  numero: string | null
  bairro: string | null
  cidade: string | null
  estado: string | null
  cep: string | null
  telefone: string | null
  whatsapp: string | null
  instagram: string | null
  email: string | null
  horarios: Partial<Record<DiaSemana, HorarioDia>> | null
  formas_pagamento: string[] | null
}

export interface Servico {
  id: number
  nome: string
  descricao?: string | null
  /** Em centavos. */
  preco: number
  duracao_min: number
  icone?: IconeServico
  ordem?: number
  ativo?: boolean
}

export interface Barbeiro {
  id: number
  nome: string
  especialidade?: string | null
  foto_url?: string | null
  ordem?: number
  ativo?: boolean
}

export type Textos = Record<string, string>

export type StatusAgendamento = 'pendente' | 'confirmado' | 'cancelado'

export interface Agendamento {
  id: number
  nome: string
  servico_id: number
  servico?: string | null
  dia: string
  hora: string
  whatsapp: string
  status: StatusAgendamento
  criado_em?: string
}

export interface Usuario {
  id?: number
  nome?: string
  name?: string
  email: string
}
