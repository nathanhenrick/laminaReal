<script setup lang="ts">
const site = useSiteStore()

useSeo('Sobre a barbearia | Lâmina Real', 'Conheça a Lâmina Real, barbearia em Umuarama-PR desde 2012: a história, o jeito de trabalhar e os barbeiros.')
</script>

<template>
  <main id="topo" class="sec pagina">
    <CabecalhoPagina eyebrow="Sobre" titulo="Tesoura, navalha e tempo de sobra." />

    <div class="texto-pagina">
      <p>A Lâmina Real é uma barbearia de Umuarama-PR, aberta em 2012. Começou com uma cadeira e a ideia de que cortar cabelo não precisa ter pressa.</p>
      <p>Aqui você é atendido na hora marcada, conversa com o barbeiro sobre o que quer e sai com o corte que veio buscar. Trabalhamos com tesoura, máquina e navalha, e acabamos cada serviço no detalhe.</p>
      <p>O ambiente é simples: boa música, toalha quente e café. O resto é com a gente.</p>
    </div>

    <ul class="numeros" aria-label="A Lâmina Real em números">
      <li><b>2012</b><span>de portas abertas</span></li>
      <li><b>{{ site.barbeiros.length }}</b><span>barbeiros</span></li>
      <li><b>{{ site.servicos.length }}</b><span>serviços</span></li>
    </ul>

    <section aria-labelledby="equipe-t">
      <h2 id="equipe-t" class="sub-titulo">Quem segura a tesoura</h2>
      <ul class="equipe">
        <li v-for="b in site.barbeiros" :key="b.id">
          <NuxtLink :to="`/barbeiros/${b.id}`">
            <img v-if="b.foto_url" :src="b.foto_url" :alt="`Foto de ${b.nome}, barbeiro`" width="400" height="500" loading="lazy">
            <b>{{ b.nome }}</b>
            <span v-if="b.especialidade">{{ b.especialidade }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <div class="pagina-cta">
      <UiBotao to="/#agendar">Agendar horário</UiBotao>
    </div>
  </main>
</template>
