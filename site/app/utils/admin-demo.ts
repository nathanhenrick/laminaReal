/**
 * Painel de demonstração, para publicar o site sem a API (ver "demoAdmin" no nuxt.config.ts).
 * Responde no próprio navegador às mesmas rotas que o painel chama. O que a pessoa cria ou edita
 * fica no sessionStorage dela: some ao fechar a aba e não aparece no site nem para mais ninguém.
 */
import { BARBEIROS_PADRAO, EMPRESA_PADRAO, SERVICOS_PADRAO, TEXTOS_PADRAO } from '~/data/padrao'

type Registro = Record<string, unknown>

const CHAVE = 'laminareal_demo'
export const CHAVE_USUARIO_DEMO = 'laminareal_demo_usuario'

const diaRelativo = (dias: number) => {
  const d = new Date()
  d.setDate(d.getDate() + dias)

  return dataIso(d)
}

function agendamentosIniciais(): Registro[] {
  const base: [string, number, string, string, number, string][] = [
    ['Rafael Souza', 0, '09:00', '(44) 99811-2001', 1, 'confirmado'],
    ['Bruno Lima', 0, '10:30', '(44) 99811-2002', 6, 'pendente'],
    ['Thiago Alves', 0, '15:00', '(44) 99811-2003', 2, 'pendente'],
    ['Gustavo Rocha', 1, '09:30', '(44) 99811-2004', 3, 'pendente'],
    ['Diego Martins', 1, '14:00', '(44) 99811-2005', 1, 'confirmado'],
    ['Lucas Ferreira', 2, '11:00', '(44) 99811-2006', 5, 'pendente'],
    ['Pedro Nunes', -1, '16:00', '(44) 99811-2007', 4, 'confirmado'],
    ['André Costa', -2, '10:00', '(44) 99811-2008', 2, 'cancelado'],
  ]

  return base.map(([nome, dias, hora, whatsapp, servico, status], i) => ({
    id: i + 1,
    nome,
    servico_id: servico,
    servico: SERVICOS_PADRAO.find((s) => s.id === servico)?.nome ?? null,
    dia: diaRelativo(dias),
    hora,
    whatsapp,
    status,
    criado_em: new Date().toISOString(),
  }))
}

function iniciais() {
  return {
    empresa: structuredClone(EMPRESA_PADRAO) as unknown as Registro,
    textos: { ...TEXTOS_PADRAO } as Registro,
    listas: {
      servicos: structuredClone(SERVICOS_PADRAO),
      barbeiros: structuredClone(BARBEIROS_PADRAO),
      agendamentos: agendamentosIniciais(),
    } as unknown as Record<string, Registro[]>,
  }
}

let banco: ReturnType<typeof iniciais> | null = null

function ler() {
  if (!banco) {
    try {
      banco = JSON.parse(sessionStorage.getItem(CHAVE) || 'null')
    } catch {
      banco = null
    }
    banco ??= iniciais()
  }

  return banco
}

function guardar() {
  try {
    sessionStorage.setItem(CHAVE, JSON.stringify(banco))
  } catch {
    // Sem espaço (fotos grandes): continua valendo em memória até recarregar a página.
  }
}

const emDataUrl = (arquivo: Blob) =>
  new Promise<string>((ok, falha) => {
    const leitor = new FileReader()
    leitor.onload = () => ok(String(leitor.result))
    leitor.onerror = () => falha(leitor.error)
    leitor.readAsDataURL(arquivo)
  })

async function campos(corpo?: Registro | FormData): Promise<Registro> {
  if (!(corpo instanceof FormData)) return { ...corpo }

  const dados: Registro = {}
  for (const [nome, valor] of corpo.entries()) {
    if (nome === '_method' || nome.includes('[')) continue
    if (valor instanceof Blob) dados[`${nome}_url`] = await emDataUrl(valor)
    else if (['ativo', 'remover_foto'].includes(nome)) dados[nome] = valor === '1'
    else if (['ordem', 'preco', 'duracao_min'].includes(nome)) dados[nome] = Number(valor)
    else dados[nome] = valor === '' ? null : valor
  }
  if (dados.remover_foto) dados.foto_url = null
  delete dados.remover_foto

  return dados
}

const naoAchou = () => ({ statusCode: 404, data: { message: 'Registro não encontrado.' } })

export async function apiDemo(
  rota: string,
  metodo = 'GET',
  corpo?: Registro | FormData,
  consulta: Record<string, string> = {},
): Promise<unknown> {
  const db = ler()
  const metodoReal = corpo instanceof FormData && corpo.get('_method') === 'PUT' ? 'PUT' : metodo
  const [recurso = '', id, acao] = rota.replace(/^\//, '').split('/')

  if (recurso === 'empresa') {
    if (metodoReal !== 'GET') Object.assign(db.empresa, await campos(corpo))
    guardar()

    return structuredClone(db.empresa)
  }

  if (recurso === 'textos') {
    if (metodoReal !== 'GET') Object.assign(db.textos, (corpo as { textos?: Registro } | undefined)?.textos ?? {})
    guardar()

    return structuredClone(db.textos)
  }

  if (recurso === 'agendamentos') {
    const lista = db.listas.agendamentos!

    if (!id) {
      const filtrada = lista.filter((a) => (!consulta.status || a.status === consulta.status) && (!consulta.dia || a.dia === consulta.dia))
      const pagina = filtrada.slice(0, Number(consulta.por_pagina) || 15)

      return { data: structuredClone(pagina), meta: { total: filtrada.length } }
    }

    const alvo = lista.find((a) => String(a.id) === id)
    if (!alvo) throw naoAchou()
    if (acao === 'confirmar') alvo.status = 'confirmado'
    else if (acao === 'cancelar') alvo.status = 'cancelado'
    else if (acao === 'remarcar') Object.assign(alvo, await campos(corpo), { status: 'pendente' })
    guardar()

    return { data: structuredClone(alvo) }
  }

  const lista = (db.listas[recurso] ??= [])
  if (!id) {
    if (metodoReal === 'GET') return structuredClone(lista)
    const novo = { ativo: true, ...(await campos(corpo)), id: Math.max(0, ...lista.map((r) => Number(r.id))) + 1 }
    lista.push(novo)
    guardar()

    return structuredClone(novo)
  }

  const i = lista.findIndex((r) => String(r.id) === id)
  if (i < 0) throw naoAchou()
  if (metodoReal === 'DELETE') {
    lista.splice(i, 1)
    guardar()

    return {}
  }
  if (metodoReal !== 'GET') {
    Object.assign(lista[i]!, await campos(corpo))
    guardar()
  }

  return structuredClone(lista[i])
}
