<script setup lang="ts">
defineProps<{ eyebrow: string; titulo: string; texto?: string }>()
</script>

<template>
  <div class="sec-head cab-pagina">
    <NuxtLink class="perfil-voltar" to="/"><span aria-hidden="true">←</span> Voltar ao início</NuxtLink>
    <p class="eyebrow">{{ eyebrow }}</p>
    <h1>{{ titulo }}</h1>
    <p v-if="texto">{{ texto }}</p>
  </div>
</template>
