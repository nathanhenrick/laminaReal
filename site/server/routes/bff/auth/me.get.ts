/** Diz quem está logado. Sem sessão responde { user: null } com status 200. */
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')

  const token = getCookie(event, COOKIE_ADMIN)
  if (!token) return { user: null }

  const resposta = await chamarApi(event, '/admin/me', {
    headers: cabecalhosParaApi(event, { authorization: `Bearer ${token}` }),
  })

  if (resposta.status === 401 || resposta.status === 403) {
    apagarSessao(event)
    return { user: null }
  }

  if (!resposta.ok) throw createError({ statusCode: 502, statusMessage: 'Servidor indisponível.' })

  const dados = await resposta.json().catch(() => null)

  return { user: dados?.usuario ?? null }
})
