<script setup lang="ts">
/** Skeleton (placeholder) de uma lista: linhas cinza pulsando no formato da tabela. */
withDefaults(defineProps<{ linhas?: number }>(), { linhas: 5 })
</script>

<template>
  <div class="esqueleto placeholder-glow" role="status" aria-label="Carregando">
    <span class="so-leitor">Carregando…</span>
    <div v-for="n in linhas" :key="n" class="linha" aria-hidden="true">
      <span class="placeholder" style="width: 8%" />
      <span class="placeholder" style="width: 34%" />
      <span class="placeholder" style="width: 18%" />
      <span class="placeholder" style="width: 12%" />
    </div>
  </div>
</template>

<style scoped>
.esqueleto {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 8px 0;
  color: var(--suave);
}

.linha {
  display: flex;
  align-items: center;
  gap: 4%;
  padding: 8px;
  border-bottom: 1px solid var(--linha);
}

.placeholder {
  height: 16px;
  border-radius: 4px;
}
</style>
