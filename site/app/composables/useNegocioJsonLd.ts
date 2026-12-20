import type { DiaSemana } from '~/types'

const DIA_SCHEMA: Record<DiaSemana, string> = {
  segunda: 'Monday', terca: 'Tuesday', quarta: 'Wednesday', quinta: 'Thursday', sexta: 'Friday', sabado: 'Saturday', domingo: 'Sunday',
}

/** Dados estruturados do negócio local (HairSalon), montados com os dados da empresa. */
export function useNegocioJsonLd() {
  const site = useSiteStore()
  const { public: { siteUrl } } = useRuntimeConfig()

  const json = computed(() => {
    const e = site.empresa
    const horarios = Object.entries(e.horarios ?? {})
      .filter(([, h]) => h?.aberto && h.abre && h.fecha)
      .map(([dia, h]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: DIA_SCHEMA[dia as DiaSemana], opens: h!.abre, closes: h!.fecha }))

    return JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'HairSalon',
      '@id': `${siteUrl}/#negocio`,
      name: 'Lâmina Real',
      description: 'Barbearia em Umuarama-PR: corte clássico, degradê, barba na navalha e pacotes.',
      url: siteUrl,
      telephone: e.telefone ? `+55${apenasDigitos(e.telefone)}` : undefined,
      email: e.email || undefined,
      foundingDate: '2012',
      address: {
        '@type': 'PostalAddress',
        streetAddress: [e.endereco, e.numero].filter(Boolean).join(', '),
        addressLocality: e.cidade,
        addressRegion: e.estado,
        postalCode: e.cep,
        addressCountry: 'BR',
      },
      openingHoursSpecification: horarios,
      paymentAccepted: (e.formas_pagamento ?? []).join(', ') || undefined,
      sameAs: e.instagram ? [`https://instagram.com/${e.instagram.replace(/^@/, '')}`] : undefined,
    })
  })

  useHead({ script: [{ type: 'application/ld+json', innerHTML: json }] })
}
