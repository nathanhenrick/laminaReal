<script setup lang="ts">
/**
 * Botão único do site: vira <button>, <a> (href) ou <NuxtLink> (to).
 * Com `carregando`, vira o loader (dentes de pente) mantendo o mesmo tamanho.
 */
withDefaults(
  defineProps<{
    carregando?: boolean
    desabilitado?: boolean
    type?: 'button' | 'submit'
    to?: string
    href?: string
    variante?: 'cheio' | 'contorno'
    compacto?: boolean
    externo?: boolean
  }>(),
  { type: 'submit', variante: 'cheio' },
)
</script>

<template>
  <NuxtLink
    v-if="to"
    class="btn carga"
    :class="[`btn--${variante}`, { 'btn--compacto': compacto }]"
    :to="to"
  >
    <span class="rotulo-botao"><slot /></span>
  </NuxtLink>
  <a
    v-else-if="href"
    class="btn carga"
    :class="[`btn--${variante}`, { 'btn--compacto': compacto }]"
    :href="href"
    :target="externo ? '_blank' : undefined"
    :rel="externo ? 'noopener noreferrer' : undefined"
  >
    <span class="rotulo-botao"><slot /></span>
  </a>
  <button
    v-else
    class="btn carga"
    :class="[`btn--${variante}`, { 'btn--compacto': compacto, 'is-loading': carregando }]"
    :type="type"
    :disabled="carregando || desabilitado"
    :aria-busy="carregando ? 'true' : undefined"
  >
    <span class="rotulo-botao"><slot /></span>
    <span class="loader" aria-hidden="true"><i /><i /><i /><i /><i /></span>
  </button>
</template>
