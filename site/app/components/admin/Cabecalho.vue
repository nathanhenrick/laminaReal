<script setup lang="ts">
defineProps<{ titulo: string }>()
</script>

<template>
  <header class="cabecalho">
    <h1>{{ titulo }}</h1>
    <slot />
  </header>
</template>

<style scoped>
.cabecalho {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 48px;
}

h1 {
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
  color: var(--tinta);
}

@media (max-width: 767px) {
  .cabecalho {
    margin-bottom: 24px;
  }

  h1 {
    font-size: 26px;
  }
}
</style>
