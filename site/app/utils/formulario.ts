export interface CampoFormulario {
  nome: string
  rotulo: string
  tipo: 'texto' | 'area' | 'numero' | 'booleano' | 'selecao' | 'imagem' | 'senha' | 'email' | 'linhas' | 'moeda' | 'data' | 'horarios'
  obrigatorio?: boolean
  /** Obrigatório só ao cadastrar (imagem e senha). */
  obrigatorioAoCriar?: boolean
  dica?: string
  maximo?: number
  padrao?: unknown
  opcoes?: { valor: string | number; rotulo: string }[]
  /** Campo da API que traz o endereço da imagem atual. */
  atual?: string
  icone?: string
  secao?: string
  largura?: 'inteira' | 'metade' | 'terco'
}

import { DIAS_SEMANA } from '~/types'

export type Valores = Record<string, unknown>

/** Valores iniciais do formulário a partir do registro (ou os padrões, ao criar). */
export function valoresIniciais(campos: CampoFormulario[], registro?: Valores): Valores {
  return Object.fromEntries(
    campos.map((campo) => {
      const valor = registro?.[campo.nome]

      if (campo.tipo === 'imagem') return [campo.nome, null]
      if (campo.tipo === 'senha') return [campo.nome, '']
      if (campo.tipo === 'linhas') return [campo.nome, Array.isArray(valor) ? valor.join('\n') : '']
      if (campo.tipo === 'horarios') {
        const h = (valor ?? {}) as Record<string, { aberto?: boolean; abre?: string | null; fecha?: string | null }>

        return [campo.nome, Object.fromEntries(DIAS_SEMANA.map((d) => [d, { aberto: !!h[d]?.aberto, abre: h[d]?.abre?.slice(0, 5) ?? '09:00', fecha: h[d]?.fecha?.slice(0, 5) ?? '18:00' }]))]
      }
      if (campo.tipo === 'booleano') return [campo.nome, valor ?? campo.padrao ?? false]
      if (campo.tipo === 'moeda') return [campo.nome, typeof valor === 'number' ? centavosParaCampo(valor) : String(campo.padrao ?? '')]

      return [campo.nome, valor ?? campo.padrao ?? '']
    }),
  )
}

const converter = (campo: CampoFormulario, valor: unknown) => {
  if (campo.tipo === 'linhas') {
    return String(valor ?? '')
      .split('\n')
      .map((linha) => linha.trim())
      .filter(Boolean)
  }
  if (campo.tipo === 'horarios') {
    const h = valor as Record<string, { aberto: boolean; abre: string; fecha: string }>

    return Object.fromEntries(DIAS_SEMANA.map((d) => [d, h[d]!.aberto ? { aberto: true, abre: h[d]!.abre, fecha: h[d]!.fecha } : { aberto: false }]))
  }
  // Preço: o painel mostra reais, a API recebe centavos.
  if (campo.tipo === 'moeda') return paraCentavos(String(valor ?? ''))
  if (campo.tipo === 'numero' && valor !== '') return Number(valor)
  if (valor === '') return null

  return valor
}

/** Corpo do envio: JSON, ou FormData quando o formulário tem imagem. */
export function montarEnvio(campos: CampoFormulario[], valores: Valores, editando: boolean) {
  const temImagem = campos.some((c) => c.tipo === 'imagem')
  const method: 'POST' | 'PUT' = editando && !temImagem ? 'PUT' : 'POST'

  if (!temImagem) {
    return { method, body: Object.fromEntries(campos.map((c) => [c.nome, converter(c, valores[c.nome])])) }
  }

  const body = new FormData()
  // O PHP só lê arquivos em POST; o Laravel entende o _method.
  if (editando) body.append('_method', 'PUT')

  for (const campo of campos) {
    const valor = converter(campo, valores[campo.nome])

    if (valor === null || valor === undefined) continue
    if (campo.tipo === 'booleano') body.append(campo.nome, valor ? '1' : '0')
    else if (Array.isArray(valor)) valor.forEach((item, i) => body.append(`${campo.nome}[${i}]`, String(item)))
    else body.append(campo.nome, valor as string | Blob)
  }

  return { method, body }
}
