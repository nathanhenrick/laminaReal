<script setup lang="ts">
const site = useSiteStore()

useSeo('Lâmina Real | Barbearia em Umuarama-PR', 'Barbearia em Umuarama-PR: corte, degradê e barba na navalha. Escolha o serviço e reserve seu horário online.')

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'HairSalon',
          name: 'Lâmina Real',
          telephone: site.empresa.telefone ?? site.empresa.whatsapp,
          email: site.empresa.email,
          address: {
            '@type': 'PostalAddress',
            streetAddress: `${site.empresa.endereco}, ${site.empresa.numero}`,
            addressLocality: site.empresa.cidade,
            addressRegion: site.empresa.estado,
            postalCode: site.empresa.cep,
            addressCountry: 'BR',
          },
          openingHours: linhasDeHorario(site.empresa.horarios),
        }).replace(/</g, '\\u003c'),
      ),
    },
  ],
})
</script>

<template>
  <main id="topo">
    <SecaoHero />
    <section id="cadeira" class="cadeira" aria-label="Cadeira de barbeiro">
      <div class="cadeira-sticky" />
    </section>
    <SecaoServicos />
    <SecaoBarbeiros />
    <SecaoAgendar />
    <CenaCadeira />
  </main>
</template>
