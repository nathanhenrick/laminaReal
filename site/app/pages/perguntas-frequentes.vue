<script setup lang="ts">
import { PERGUNTAS } from '~/data/faq'

const site = useSiteStore()
const horarios = computed(() => linhasDeHorario(site.empresa.horarios).join('; '))
const pagamento = computed(() => (site.empresa.formas_pagamento ?? []).join(', '))

const perguntas = computed(() => [
  { pergunta: 'Qual o horário de atendimento?', resposta: horarios.value ? `${horarios.value}.` : 'Veja o horário na página de contato.' },
  { pergunta: 'Quais as formas de pagamento?', resposta: pagamento.value ? `Aceitamos ${pagamento.value}.` : 'Pergunte pelo WhatsApp.' },
  ...PERGUNTAS,
])

useSeo('Perguntas frequentes | Lâmina Real', 'Respostas sobre horário, agendamento, pagamento e atendimento na Lâmina Real, barbearia em Umuarama-PR.')
useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: computed(() => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: perguntas.value.map((p) => ({ '@type': 'Question', name: p.pergunta, acceptedAnswer: { '@type': 'Answer', text: p.resposta } })),
    })),
  }],
})
</script>

<template>
  <main id="topo" class="sec pagina">
    <CabecalhoPagina eyebrow="Dúvidas" titulo="Perguntas frequentes." texto="Não achou a sua? Chame no WhatsApp que a gente responde." />

    <div class="faq">
      <details v-for="p in perguntas" :key="p.pergunta">
        <summary>{{ p.pergunta }}</summary>
        <p>{{ p.resposta }}</p>
      </details>
    </div>

    <div class="pagina-cta">
      <UiBotao to="/contato">Falar com a gente</UiBotao>
    </div>
  </main>
</template>
