import type { Barbeiro, Empresa, Servico, Textos } from '~/types'

/** Valores usados enquanto a API não responde. Mesmo formato dela. */
export const EMPRESA_PADRAO: Empresa = {
  nome: 'Lâmina Real Barbearia Ltda',
  cnpj: '00.000.000/0001-00',
  endereco: 'Rua das Tesouras',
  numero: '128',
  bairro: 'Centro',
  cidade: 'Umuarama',
  estado: 'PR',
  cep: '00000-000',
  telefone: '(44) 99999-0000',
  whatsapp: '(44) 99999-0000',
  instagram: 'laminareal.barbearia',
  email: 'contato@laminareal.example',
  horarios: {
    segunda: { aberto: false },
    terca: { aberto: true, abre: '09:00', fecha: '20:00' },
    quarta: { aberto: true, abre: '09:00', fecha: '20:00' },
    quinta: { aberto: true, abre: '09:00', fecha: '20:00' },
    sexta: { aberto: true, abre: '09:00', fecha: '20:00' },
    sabado: { aberto: true, abre: '09:00', fecha: '18:00' },
    domingo: { aberto: false },
  },
  formas_pagamento: ['Pix', 'débito', 'crédito', 'dinheiro'],
}

export const SERVICOS_PADRAO: Servico[] = [
  { id: 1, nome: 'Corte clássico', descricao: 'Tesoura e pente, acabamento na navalha.', preco: 2800, duracao_min: 40, icone: 'tesoura', ordem: 1, ativo: true },
  { id: 2, nome: 'Degradê', descricao: 'Máquina na régua, transição limpa.', preco: 3200, duracao_min: 45, icone: 'maquina', ordem: 2, ativo: true },
  { id: 3, nome: 'Barba na navalha', descricao: 'Toalha quente, navalha e hidratação.', preco: 2400, duracao_min: 30, icone: 'navalha', ordem: 3, ativo: true },
  { id: 4, nome: 'Risca e penteado', descricao: 'Pente fino, pomada e definição.', preco: 2000, duracao_min: 20, icone: 'pente', ordem: 4, ativo: true },
  { id: 5, nome: 'Barba completa', descricao: 'Aparo, espuma no pincel e contorno.', preco: 2800, duracao_min: 25, icone: 'pincel', ordem: 5, ativo: true },
  { id: 6, nome: 'Corte + barba', descricao: 'O serviço completo, do início ao fim.', preco: 5200, duracao_min: 70, icone: 'combo', ordem: 6, ativo: true },
]

export const BARBEIROS_PADRAO: Barbeiro[] = [
  { id: 1, nome: 'Parzival Dumble', especialidade: 'Corte clássico e tesoura', foto_url: '/img/parzival-dumble.jpg', ordem: 1, ativo: true },
  { id: 2, nome: 'Lancelot Dulac', especialidade: 'Degradê e acabamento', foto_url: '/img/lancelot-dulac.jpg', ordem: 2, ativo: true },
  { id: 3, nome: 'Constantino Medeiros', especialidade: 'Barba e navalha', foto_url: '/img/constantino-medeiros.jpg', ordem: 3, ativo: true },
]

/** Textos editáveis do site, em chaves planas. */
export const TEXTOS_PADRAO: Textos = {
  hero_eyebrow: 'Barbearia · Desde 2012',
  hero_titulo: 'Corte justo.',
  hero_destaque: 'Estilo em dia.',
  hero_texto: 'Tesoura, navalha e tempo de sobra. Aqui ninguém corre: você sai com o corte que veio buscar.',
  servicos_eyebrow: 'Serviços',
  servicos_titulo: 'Seis serviços, uma ferramenta para cada.',
  servicos_texto: 'Escolha um para já deixar o horário encaminhado.',
  barbeiros_eyebrow: 'Barbeiros',
  barbeiros_titulo: 'Quem segura a tesoura.',
  agendar_eyebrow: 'Agendamento',
  agendar_titulo: 'Reserve sua cadeira.',
  agendar_texto: 'Preencha e a gente confirma pelo WhatsApp em até uma hora, em horário de atendimento.',
  rodape_texto: 'Barbearia em Umuarama-PR. Tesoura, navalha e tempo de sobra.',
}
