<script setup lang="ts">
const empresa = computed(() => useSiteStore().empresa)

// LGPD: o iframe do Google só entra na página depois do clique.
const mapaAberto = ref(false)
const enderecoCompleto = computed(() =>
  [`${empresa.value.endereco}, ${empresa.value.numero}`, empresa.value.bairro, empresa.value.cidade, empresa.value.estado].filter(Boolean).join(', '),
)
const mapaSrc = computed(() => `https://www.google.com/maps?q=${encodeURIComponent(enderecoCompleto.value)}&output=embed`)
const mapaLink = computed(() => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(enderecoCompleto.value)}`)
</script>

<template>
  <div class="mapa">
    <iframe
      v-if="mapaAberto"
      :src="mapaSrc"
      :title="`Mapa: ${enderecoCompleto}`"
      loading="lazy"
      referrerpolicy="no-referrer-when-downgrade"
      allowfullscreen
    />
    <div v-else class="espera">
      <strong>Como chegar</strong>
      <address class="endereco">{{ enderecoCompleto }}</address>
      <UiBotao type="button" compacto @click="mapaAberto = true">Ver o mapa</UiBotao>
      <a class="linha" :href="mapaLink" target="_blank" rel="noopener noreferrer"><span class="sub">Abrir no Google Maps</span></a>
    </div>
  </div>
</template>
