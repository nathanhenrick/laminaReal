// Leitura pública: /bff/publico/servicos vira GET /servicos na API. Se a API cair, responde 502 e o site usa os padrões.
const RECURSOS = ['empresa', 'servicos', 'barbeiros', 'textos']

export default defineEventHandler(async (event) => {
  const recurso = getRouterParam(event, 'recurso') ?? ''
  if (!RECURSOS.includes(recurso)) throw createError({ statusCode: 404, statusMessage: 'Não encontrado.' })

  const resposta = await chamarApi(event, `/${recurso}`, { headers: cabecalhosParaApi(event) }, 4000)
  if (!resposta.ok) throw createError({ statusCode: 502, statusMessage: 'Servidor indisponível.' })

  setResponseHeader(event, 'cache-control', 'public, max-age=0, s-maxage=30')
  setResponseHeader(event, 'content-type', 'application/json')

  return await resposta.text()
})
