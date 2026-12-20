import { z } from 'zod'

const hoje = () => new Date().toISOString().slice(0, 10)

// Mesmas regras do formulário. O servidor nunca confia só na checagem do navegador.
const corpo = z.object({
  nome: z.string().trim().min(3).max(80).regex(/^[A-Za-zÀ-ÿ' ]+$/),
  servico_id: z.coerce.number().int().positive(),
  dia: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((d) => d >= hoje(), 'Escolha uma data a partir de hoje.'),
  hora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  whatsapp: z.string().regex(/^\(\d{2}\) 9\d{4}-\d{4}$/),
  consentimento: z.literal(true),
})

export default defineEventHandler(async (event) => {
  exigirPedidoDoSite(event)

  const entrada = corpo.safeParse(await readBody(event))
  if (!entrada.success) {
    setResponseStatus(event, 422)
    const erros: Record<string, string[]> = {}
    for (const problema of entrada.error.issues) (erros[String(problema.path[0] ?? 'form')] ??= []).push(problema.message)

    return { message: 'Confira os dados informados.', errors: erros }
  }

  const resposta = await chamarApi(event, '/agendamentos', {
    method: 'POST',
    headers: cabecalhosParaApi(event, { 'content-type': 'application/json' }),
    body: JSON.stringify(entrada.data),
  })

  setResponseStatus(event, resposta.status)
  setResponseHeader(event, 'content-type', resposta.headers.get('content-type') ?? 'application/json')

  return await resposta.text()
})
