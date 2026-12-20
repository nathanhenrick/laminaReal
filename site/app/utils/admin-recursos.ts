import type { CampoFormulario } from '~/utils/formulario'

export interface ColunaTabela {
  campo: string
  rotulo: string
  tipo?: 'texto' | 'imagem' | 'booleano' | 'data' | 'moeda' | 'status' | 'minutos'
}

export interface RecursoAdmin {
  titulo: string
  singular: string
  genero: 'o' | 'a'
  /** Campo que identifica o registro nas mensagens. */
  nome: string
  colunas: ColunaTabela[]
  campos: CampoFormulario[]
}

const ordem: CampoFormulario = { nome: 'ordem', rotulo: 'Ordem de exibição', tipo: 'numero', padrao: 0, dica: 'Número menor aparece primeiro.', secao: 'Exibição', largura: 'metade', icone: 'bi-sort-numeric-down' }
const ativo: CampoFormulario = { nome: 'ativo', rotulo: 'Mostrar no site', tipo: 'booleano', padrao: true, secao: 'Exibição', largura: 'metade' }

export const RECURSOS: Record<string, RecursoAdmin> = {
  servicos: {
    titulo: 'Serviços e preços',
    singular: 'serviço',
    genero: 'o',
    nome: 'nome',
    colunas: [
      { campo: 'nome', rotulo: 'Serviço' },
      { campo: 'preco', rotulo: 'Preço', tipo: 'moeda' },
      { campo: 'duracao_min', rotulo: 'Duração', tipo: 'minutos' },
      { campo: 'ordem', rotulo: 'Ordem' },
      { campo: 'ativo', rotulo: 'No site', tipo: 'booleano' },
    ],
    campos: [
      { icone: 'bi-scissors', nome: 'nome', rotulo: 'Nome do serviço', tipo: 'texto', obrigatorio: true, maximo: 100 },
      { icone: 'bi-card-text', nome: 'descricao', rotulo: 'Descrição curta', tipo: 'texto', maximo: 500 },
      { nome: 'preco', rotulo: 'Preço (R$)', tipo: 'moeda', obrigatorio: true, dica: 'Em reais, ex.: 28,00.', largura: 'metade', icone: 'bi-currency-dollar' },
      { nome: 'duracao_min', rotulo: 'Duração (minutos)', tipo: 'numero', obrigatorio: true, padrao: 30, largura: 'metade', icone: 'bi-clock' },
      ordem,
      ativo,
    ],
  },
  barbeiros: {
    titulo: 'Barbeiros',
    singular: 'barbeiro',
    genero: 'o',
    nome: 'nome',
    colunas: [
      { campo: 'foto_url', rotulo: 'Foto', tipo: 'imagem' },
      { campo: 'nome', rotulo: 'Nome' },
      { campo: 'especialidade', rotulo: 'Especialidade' },
      { campo: 'ordem', rotulo: 'Ordem' },
      { campo: 'ativo', rotulo: 'No site', tipo: 'booleano' },
    ],
    campos: [
      { icone: 'bi-person', nome: 'nome', rotulo: 'Nome', tipo: 'texto', obrigatorio: true, maximo: 100 },
      { icone: 'bi-card-text', nome: 'especialidade', rotulo: 'Especialidade', tipo: 'texto', maximo: 150 },
      { nome: 'foto', rotulo: 'Foto', tipo: 'imagem', atual: 'foto_url', dica: 'JPG, PNG ou WebP, até 2 MB, no mínimo 200x200. Melhor em pé (proporção 4:5).' },
      { nome: 'remover_foto', rotulo: 'Remover a foto atual', tipo: 'booleano', padrao: false, secao: 'Exibição' },
      ordem,
      ativo,
    ],
  },
}

export const CAMPOS_EMPRESA: CampoFormulario[] = [
  { nome: 'nome', rotulo: 'Razão social', tipo: 'texto', obrigatorio: true, maximo: 100, secao: 'Identidade', largura: 'metade', icone: 'bi-shop' },
  { nome: 'cnpj', rotulo: 'CNPJ', tipo: 'texto', maximo: 18, secao: 'Identidade', largura: 'metade', dica: 'Aparece no rodapé, como pede a lei.' },
  { nome: 'telefone', rotulo: 'Telefone', tipo: 'texto', maximo: 20, secao: 'Contato', largura: 'metade', icone: 'bi-telephone' },
  { nome: 'whatsapp', rotulo: 'WhatsApp', tipo: 'texto', maximo: 20, secao: 'Contato', largura: 'metade', icone: 'bi-whatsapp', dica: 'Formato (44) 99999-0000.' },
  { nome: 'instagram', rotulo: 'Instagram', tipo: 'texto', maximo: 60, secao: 'Contato', largura: 'metade', icone: 'bi-instagram' },
  { nome: 'email', rotulo: 'E-mail', tipo: 'email', maximo: 120, secao: 'Contato', largura: 'metade', icone: 'bi-envelope' },
  { nome: 'endereco', rotulo: 'Rua', tipo: 'texto', maximo: 150, secao: 'Endereço', largura: 'metade' },
  { nome: 'numero', rotulo: 'Número', tipo: 'texto', maximo: 15, secao: 'Endereço', largura: 'metade' },
  { nome: 'bairro', rotulo: 'Bairro', tipo: 'texto', maximo: 80, secao: 'Endereço', largura: 'terco' },
  { nome: 'cidade', rotulo: 'Cidade', tipo: 'texto', maximo: 80, secao: 'Endereço', largura: 'terco' },
  { nome: 'estado', rotulo: 'UF', tipo: 'texto', maximo: 2, secao: 'Endereço', largura: 'terco' },
  { nome: 'cep', rotulo: 'CEP', tipo: 'texto', maximo: 9, secao: 'Endereço', largura: 'metade' },
  { nome: 'horarios', rotulo: 'Horário de cada dia', tipo: 'horarios', secao: 'Atendimento', dica: 'Aparece no começo do site e no rodapé.' },
  { nome: 'formas_pagamento', rotulo: 'Formas de pagamento', tipo: 'linhas', secao: 'Atendimento', dica: 'Uma por linha.' },
]

export const CAMPOS_TEXTOS: CampoFormulario[] = [
  { nome: 'hero_eyebrow', rotulo: 'Linha acima do título', tipo: 'texto', obrigatorio: true, maximo: 80, secao: 'Início' },
  { nome: 'hero_titulo', rotulo: 'Título (parte branca)', tipo: 'texto', obrigatorio: true, maximo: 60, secao: 'Início', largura: 'metade' },
  { nome: 'hero_destaque', rotulo: 'Título (parte dourada)', tipo: 'texto', obrigatorio: true, maximo: 60, secao: 'Início', largura: 'metade' },
  { nome: 'hero_texto', rotulo: 'Texto de apoio', tipo: 'area', obrigatorio: true, maximo: 240, secao: 'Início' },
  { nome: 'servicos_eyebrow', rotulo: 'Linha acima do título', tipo: 'texto', obrigatorio: true, maximo: 40, secao: 'Serviços', largura: 'metade' },
  { nome: 'servicos_titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true, maximo: 120, secao: 'Serviços' },
  { nome: 'servicos_texto', rotulo: 'Texto', tipo: 'texto', obrigatorio: true, maximo: 200, secao: 'Serviços' },
  { nome: 'barbeiros_eyebrow', rotulo: 'Linha acima do título', tipo: 'texto', obrigatorio: true, maximo: 40, secao: 'Barbeiros', largura: 'metade' },
  { nome: 'barbeiros_titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true, maximo: 120, secao: 'Barbeiros' },
  { nome: 'agendar_eyebrow', rotulo: 'Linha acima do título', tipo: 'texto', obrigatorio: true, maximo: 40, secao: 'Agendamento', largura: 'metade' },
  { nome: 'agendar_titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true, maximo: 120, secao: 'Agendamento' },
  { nome: 'agendar_texto', rotulo: 'Texto', tipo: 'area', obrigatorio: true, maximo: 240, secao: 'Agendamento' },
  { nome: 'rodape_texto', rotulo: 'Frase do rodapé', tipo: 'texto', obrigatorio: true, maximo: 160, secao: 'Rodapé' },
]
