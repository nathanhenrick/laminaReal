import { z } from 'zod'

const corpo = z.object({ email: z.string().trim().email().max(120), senha: z.string().min(1).max(200) })

export default defineEventHandler(async (event) => {
  exigirPedidoDoSite(event)

  const entrada = corpo.safeParse(await readBody(event))
  if (!entrada.success) {
    setResponseStatus(event, 422)
    return { message: 'Informe e-mail e senha válidos.' }
  }

  const { email, senha } = entrada.data
  const resposta = await chamarApi(event, '/admin/login', {
    method: 'POST',
    headers: cabecalhosParaApi(event, { 'content-type': 'application/json' }),
    body: JSON.stringify({ email, password: senha }),
  })
  const dados = await resposta.json().catch(() => null)

  if (!resposta.ok) {
    setResponseStatus(event, resposta.status)

    return { message: dados?.message ?? 'Não foi possível entrar.' }
  }

  // A API entrega o token em cookie HttpOnly; o BFF lê o Set-Cookie e guarda o próprio cookie.
  const bruto = resposta.headers.getSetCookie().find((c) => c.startsWith('lamina_admin='))
  const token = bruto ? decodeURIComponent(bruto.split(';')[0]!.slice('lamina_admin='.length)) : dados?.token
  if (!token) throw createError({ statusCode: 502, statusMessage: 'Resposta inválida do servidor.' })

  setCookie(event, COOKIE_ADMIN, String(token), opcoesCookie())

  // O token nunca volta para o navegador.
  return { user: dados?.usuario ?? null }
})
