export default defineEventHandler(async (event) => {
  exigirPedidoDoSite(event)

  const token = getCookie(event, COOKIE_ADMIN)
  if (token) {
    await chamarApi(event, '/admin/logout', {
      method: 'POST',
      headers: cabecalhosParaApi(event, { authorization: `Bearer ${token}` }),
    }).catch(() => null)
  }

  apagarSessao(event)

  return { ok: true }
})
