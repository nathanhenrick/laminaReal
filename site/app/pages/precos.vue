<script setup lang="ts">
const site = useSiteStore()
const pagamento = computed(() => (site.empresa.formas_pagamento ?? []).join(', '))
const combos = computed(() => site.servicos.filter((s) => s.icone === 'combo'))
const avulsos = computed(() => site.servicos.filter((s) => s.icone !== 'combo'))

useSeo('Preços e pacotes | Lâmina Real', 'Tabela de preços e duração dos serviços da Lâmina Real: corte, degradê, barba e pacotes. Umuarama-PR.')
</script>

<template>
  <main id="topo" class="sec pagina">
    <CabecalhoPagina eyebrow="Preços" titulo="Preço justo, serviço na régua." texto="Valores de cada serviço e quanto tempo ele leva. Sem taxa escondida." />

    <div v-if="!site.carregado" class="preco-lista placeholder-glow" role="status" aria-label="Carregando preços">
      <p v-for="n in 5" :key="n" class="preco-linha" aria-hidden="true"><span class="placeholder" style="width: 12rem; max-width: 60%" /><span class="placeholder" style="width: 4rem" /></p>
    </div>

    <template v-else>
      <section v-if="combos.length" aria-labelledby="pacotes-t" class="pacotes">
        <h2 id="pacotes-t">Pacotes</h2>
        <ul>
          <li v-for="p in combos" :key="p.id" class="pacote">
            <div>
              <h3>{{ p.nome }}</h3>
              <p>{{ p.descricao }}</p>
              <small>{{ p.duracao_min }} min</small>
            </div>
            <b>{{ reais(p.preco) }}</b>
          </li>
        </ul>
      </section>

      <section aria-labelledby="avulsos-t">
        <h2 id="avulsos-t">Serviços avulsos</h2>
        <ul class="perfil-lista preco-lista">
          <li v-for="s in avulsos" :key="s.id">
            <span>{{ s.nome }}<small>{{ s.duracao_min }} min</small><em v-if="s.descricao">{{ s.descricao }}</em></span>
            <b>{{ reais(s.preco) }}</b>
          </li>
        </ul>
      </section>

      <p v-if="pagamento" class="pagina-nota">Formas de pagamento: {{ pagamento }}.</p>
    </template>

    <div class="pagina-cta">
      <UiBotao to="/#agendar">Agendar horário</UiBotao>
    </div>
  </main>
</template>
