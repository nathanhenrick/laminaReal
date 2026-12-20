<script setup lang="ts">
const site = useSiteStore()
const empresa = computed(() => site.empresa)
const horarios = computed(() => linhasDeHorario(empresa.value.horarios))
const whatsappLink = computed(() => `https://wa.me/55${apenasDigitos(empresa.value.whatsapp ?? '')}`)
const semArroba = (t: string) => t.replace(/^@/, '')

useSeo('Contato e como chegar | Lâmina Real', 'Endereço, horário de atendimento, WhatsApp e mapa da Lâmina Real, barbearia em Umuarama-PR.')
</script>

<template>
  <main id="topo" class="sec pagina">
    <CabecalhoPagina eyebrow="Contato" titulo="Venha tomar um café." texto="Estamos no Centro de Umuarama. Chame no WhatsApp ou passe por aqui." />

    <div class="contato-grade">
      <section aria-labelledby="falar-t">
        <h2 id="falar-t" class="sub-titulo">Fale com a gente</h2>
        <ul class="contato-lista">
          <li v-if="empresa.whatsapp"><span>WhatsApp</span><a :href="whatsappLink" target="_blank" rel="noopener noreferrer">{{ empresa.whatsapp }}</a></li>
          <li v-if="empresa.telefone"><span>Telefone</span><a :href="`tel:+55${apenasDigitos(empresa.telefone)}`">{{ empresa.telefone }}</a></li>
          <li v-if="empresa.email"><span>E-mail</span><a :href="`mailto:${empresa.email}`">{{ empresa.email }}</a></li>
          <li v-if="empresa.instagram"><span>Instagram</span><a :href="`https://instagram.com/${semArroba(empresa.instagram)}`" target="_blank" rel="noopener noreferrer">@{{ semArroba(empresa.instagram) }}</a></li>
        </ul>
      </section>

      <section aria-labelledby="visite-t">
        <h2 id="visite-t" class="sub-titulo">Visite</h2>
        <address class="contato-end">
          {{ empresa.endereco }}, {{ empresa.numero }} · {{ empresa.bairro }}<br>
          {{ empresa.cidade }}-{{ empresa.estado }} · CEP {{ empresa.cep }}
        </address>
        <ul class="contato-horas">
          <li v-for="linha in horarios" :key="linha">{{ linha }}</li>
        </ul>
      </section>
    </div>

    <MapaSite />

    <div class="pagina-cta">
      <UiBotao to="/#agendar">Agendar horário</UiBotao>
    </div>
  </main>
</template>
