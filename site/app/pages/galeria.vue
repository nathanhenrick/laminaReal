<script setup lang="ts">
import { GALERIA } from '~/data/galeria'

useSeo('Galeria de cortes | Lâmina Real', 'Veja cortes, degradês e barbas feitos na Lâmina Real, barbearia em Umuarama-PR.')
</script>

<template>
  <main id="topo" class="sec pagina">
    <CabecalhoPagina eyebrow="Galeria" titulo="Cortes que saíram da cadeira." texto="Um pouco do que a gente faz por aqui. Gostou de algum? Leve a foto e mostre ao barbeiro." />

    <ul class="galeria">
      <li v-for="(foto, i) in GALERIA" :key="foto.src" data-aos="fade-up" data-aos-duration="900" :data-aos-delay="(i % 3) * 120">
        <figure>
          <img :src="foto.src" :alt="foto.alt" width="800" height="1000" loading="lazy">
          <figcaption><b>{{ foto.legenda }}</b><span>{{ foto.barbeiro }}</span></figcaption>
        </figure>
      </li>
    </ul>

    <div class="pagina-cta">
      <UiBotao to="/#agendar">Agendar horário</UiBotao>
    </div>
  </main>
</template>
