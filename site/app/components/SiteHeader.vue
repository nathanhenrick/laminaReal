<script setup lang="ts">
const aberto = ref(false)
const fechar = () => (aberto.value = false)

watch(() => useRoute().fullPath, fechar)

const tema = useTema()
useHead({ htmlAttrs: { 'data-tema': tema } })

function aoTeclar(e: KeyboardEvent) {
  if (e.key === 'Escape') fechar()
}
onMounted(() => window.addEventListener('keydown', aoTeclar))
onBeforeUnmount(() => window.removeEventListener('keydown', aoTeclar))
</script>

<template>
  <header class="top" :data-aberto="aberto ? '' : undefined" data-aos="fade-down" data-aos-duration="900">
    <NuxtLink class="logo" to="/#topo" aria-label="Lâmina Real Barbearia, início" @click="fechar"><LogoMarca /></NuxtLink>
    <nav id="nav-principal" aria-label="Principal">
      <NuxtLink to="/#cardapio" @click="fechar">Serviços</NuxtLink>
      <NuxtLink to="/#barbeiros" @click="fechar">Barbeiros</NuxtLink>
      <NuxtLink to="/galeria" @click="fechar">Galeria</NuxtLink>
      <NuxtLink to="/sobre" @click="fechar">Sobre</NuxtLink>
      <NuxtLink to="/contato" @click="fechar">Contato</NuxtLink>
      <NuxtLink class="nav-cta" to="/#agendar" @click="fechar">Agendar</NuxtLink>
    </nav>
    <div class="direita">
      <SiteTema />
      <NuxtLink class="nav-cta nav-cta-pc" to="/#agendar" @click="fechar">Agendar</NuxtLink>
      <button
        type="button"
        class="menu-btn"
        :aria-expanded="aberto"
        aria-controls="nav-principal"
        :aria-label="aberto ? 'Fechar o menu' : 'Abrir o menu'"
        @click="aberto = !aberto"
      >
        <span class="menu-btn-barras" aria-hidden="true"><i /><i /><i /></span>
      </button>
    </div>
  </header>
  <div class="menu-fundo" :data-aberto="aberto ? '' : undefined" aria-hidden="true" @click="fechar" />
</template>
