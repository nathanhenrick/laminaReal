export function useSeo(titulo: string, descricao: string, opcoes: { indexar?: boolean } = {}) {
  const { public: { siteUrl } } = useRuntimeConfig()
  const rota = useRoute()

  useSeoMeta({
    title: titulo,
    description: descricao,
    ogTitle: titulo,
    ogDescription: descricao,
    ogType: 'website',
    ogLocale: 'pt_BR',
    robots: opcoes.indexar === false ? 'noindex, follow' : 'index, follow',
  })
  useHead({ link: [{ rel: 'canonical', href: `${siteUrl}${rota.path}` }] })
}
