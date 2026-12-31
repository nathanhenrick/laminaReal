<script setup lang="ts">
const site = useSiteStore()
const t = computed(() => site.textos)
</script>

<template>
  <section id="barbeiros" class="sec" aria-labelledby="barbeiros-t">
    <div class="sec-head" data-aos="fade-up" data-aos-duration="1100">
      <p class="eyebrow">{{ t.barbeiros_eyebrow }}</p>
      <h2 id="barbeiros-t">{{ t.barbeiros_titulo }}</h2>
    </div>

    <ul v-if="!site.carregado" class="team" role="status" aria-label="Carregando barbeiros">
      <li v-for="n in 3" :key="n" class="card placeholder-glow" aria-hidden="true">
        <span class="placeholder foto-esqueleto" />
        <h3><span class="placeholder" style="width: 10rem" /></h3>
        <p><span class="placeholder" style="width: 8rem" /></p>
      </li>
    </ul>

    <ul v-else class="team">
      <li v-for="(b, i) in site.barbeiros" :key="b.id" class="card" data-aos="fade-up" data-aos-duration="800" :data-aos-delay="i * 150">
        <img
          v-if="b.foto_url"
          :src="b.foto_url"
          :alt="`Foto de ${b.nome}, barbeiro`"
          width="800"
          height="1000"
          loading="lazy"
        >
        <div v-else class="sem-foto" role="img" :aria-label="`${b.nome}, barbeiro, sem foto`">{{ b.nome.charAt(0) }}</div>
        <h3><NuxtLink class="card-link" :to="`/barbeiros/${b.id}`" :aria-label="`Ver perfil de ${b.nome}`">{{ b.nome }}</NuxtLink></h3>
        <p v-if="b.especialidade">{{ b.especialidade }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.card { position: relative; }
.card-link { color: inherit; text-decoration: none; }
.card-link::after { content: ""; position: absolute; inset: 0; }
.card:hover .card-link, .card-link:focus-visible { color: var(--accent); }
.card-link:focus-visible { outline: none; }
.card:has(.card-link:focus-visible) { outline: 2px solid var(--accent); outline-offset: 4px; }

.foto-esqueleto {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 5;
  max-height: min(64vh, 34rem);
}

.sem-foto {
  display: grid;
  place-items: center;
  width: 100%;
  aspect-ratio: 4 / 5;
  max-height: min(64vh, 34rem);
  border: 1px solid var(--line);
  font: 800 4rem/1 var(--serif);
  color: var(--accent);
}
</style>
