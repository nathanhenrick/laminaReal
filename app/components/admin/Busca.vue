<script setup lang="ts">
const texto = defineModel<string>({ required: true })
</script>

<template>
  <label class="busca">
    <i class="bi bi-search" aria-hidden="true" />
    <span class="so-leitor">Pesquisar</span>
    <input v-model="texto" type="search" placeholder="Pesquisar">
  </label>
</template>

<style scoped>
.busca {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 38px;
  padding: 0 14px;
  border: 1px solid var(--linha);
  border-radius: 8px;
  background: var(--superficie-2);
  font-size: 14px;
}

.busca:focus-within {
  border-color: var(--ouro);
  outline: 2px solid var(--ouro);
}

input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--tinta);
  font: inherit;
}

input:focus-visible {
  outline: none;
}

@media (min-width: 768px) {
  .busca {
    width: 260px;
  }
}
</style>
