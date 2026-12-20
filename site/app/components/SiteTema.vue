<script setup lang="ts">
/** Botão do tema do site: cada clique troca entre claro, escuro e automático. */
const tema = useTema()

const PROXIMO = { auto: 'claro', claro: 'escuro', escuro: 'auto' } as const
const NOME = { auto: 'automático', claro: 'claro', escuro: 'escuro' } as const

const rotulo = computed(() => `Tema ${NOME[tema.value]}. Clique para mudar para ${NOME[PROXIMO[tema.value]]}.`)
</script>

<template>
  <button type="button" class="tema-btn" :aria-label="rotulo" :title="rotulo" @click="tema = PROXIMO[tema]">
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <template v-if="tema === 'claro'">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </template>
      <path v-else-if="tema === 'escuro'" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
      <template v-else>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
      </template>
    </svg>
  </button>
</template>
