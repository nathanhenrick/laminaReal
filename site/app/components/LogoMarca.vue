<script setup lang="ts">
defineProps<{ nome?: string; rodape?: boolean; pequeno?: boolean; empilhada?: boolean; semSub?: boolean }>()
</script>

<template>
  <span class="logo-marca" :class="{ 'foot-logo': rodape, pequeno, empilhada }">
    <svg class="logo-emb" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="30.5" /><circle class="thin" cx="32" cy="32" r="27" />
      <use href="#i-tesoura" x="14" y="10" width="36" height="36" />
      <path class="thin" d="M20 52h24" /><circle class="dot" cx="32" cy="52" r="1.3" />
      <circle class="dot" cx="25" cy="52" r=".9" /><circle class="dot" cx="39" cy="52" r=".9" />
    </svg>
    <span class="logo-txt"><b>{{ nome ?? 'Lâmina Real' }}</b><i v-if="!empilhada && !semSub">Barbearia</i></span>
  </span>
</template>

<style scoped>
.logo-marca {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  --s: 1;
}

.foot-logo {
  --s: 1.2;
}

.pequeno {
  --s: 0.62;
  gap: 0.5rem;
}
</style>
