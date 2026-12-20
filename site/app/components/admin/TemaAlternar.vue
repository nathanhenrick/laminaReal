<script setup lang="ts">
/** Escolha do tema do painel: claro, escuro ou automático (segue o sistema). */
const tema = defineModel<'auto' | 'claro' | 'escuro'>({ required: true })

const OPCOES = [
  { valor: 'claro', rotulo: 'Tema claro', icone: 'bi-sun' },
  { valor: 'escuro', rotulo: 'Tema escuro', icone: 'bi-moon-stars' },
  { valor: 'auto', rotulo: 'Tema automático, igual ao do sistema', icone: 'bi-circle-half' },
] as const
</script>

<template>
  <div class="tema" role="radiogroup" aria-label="Tema do painel">
    <button
      v-for="o in OPCOES"
      :key="o.valor"
      type="button"
      role="radio"
      :aria-checked="tema === o.valor"
      :aria-label="o.rotulo"
      :title="o.rotulo"
      :class="{ ativo: tema === o.valor }"
      @click="tema = o.valor"
    >
      <i class="bi" :class="o.icone" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.tema {
  display: inline-flex;
  padding: 3px;
  gap: 2px;
  border: 1px solid var(--linha-forte);
  border-radius: 999px;
  background: var(--superficie);
}

.tema button {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--suave);
  font-size: 14px;
  cursor: pointer;
  transition:
    background-color 0.25s ease,
    color 0.25s ease;
}

.tema button:hover {
  color: var(--tinta);
}

.tema button.ativo {
  background: var(--ouro);
  color: var(--sobre-ouro);
}

.tema button:focus-visible {
  outline: 2px solid var(--ouro);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .tema button {
    transition: none;
  }
}
</style>
