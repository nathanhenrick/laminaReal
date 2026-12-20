export default defineEventHandler((event) => {
  const { public: { siteUrl } } = useRuntimeConfig(event)

  setHeader(event, 'content-type', 'text/plain; charset=utf-8')

  // Robôs de busca e de IA podem ler o site público. Só o painel e o BFF ficam fora.
  return `User-agent: *\nDisallow: /admin\nDisallow: /bff\n\nSitemap: ${siteUrl}/sitemap.xml\n`
})
