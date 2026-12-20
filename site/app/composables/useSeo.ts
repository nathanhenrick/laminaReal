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
    ogSiteName: 'Lâmina Real',
    ogUrl: `${siteUrl}${rota.path}`,
    // Imagem padrão de compartilhamento. Troque por uma arte 1200x630 quando houver.
    ogImage: `${siteUrl}/img/parzival-dumble.jpg`,
    ogImageAlt: 'Barbeiro da Lâmina Real na cadeira',
    twitterCard: 'summary_large_image',
    robots: opcoes.indexar === false ? 'noindex, follow' : 'index, follow',
  })
  useHead({ link: [{ rel: 'canonical', href: `${siteUrl}${rota.path}` }] })
}
