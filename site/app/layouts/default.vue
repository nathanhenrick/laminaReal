<script setup lang="ts">
const site = useSiteStore()

// Decide cedo se a cena é estática (reduced motion ou sem WebGL) para o layout já nascer certo.
const DECIDE_CENA = `(function(){var r=document.documentElement;var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;var gl=false;try{var c=document.createElement('canvas');gl=!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){}if(!gl)r.classList.add('no-gl');if(reduce||!gl)r.classList.add('static')})()`

useNegocioJsonLd()

useHead({ script: [{ innerHTML: DECIDE_CENA, tagPosition: 'head' }] })

useLazyAsyncData('site', async () => {
  await site.carregar()
  return true
})
</script>

<template>
  <div class="site">
    <a class="skip" href="#cardapio">Pular para os serviços</a>
    <div class="grain" aria-hidden="true" />
    <IconesSprite />
    <SiteHeader />
    <slot />
    <SiteFooter />
  </div>
</template>
