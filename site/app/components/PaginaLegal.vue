<script setup lang="ts">
defineProps<{ titulo: string; atualizacao: string }>()
</script>

<template>
  <main class="legal">
    <NuxtLink class="voltar" to="/">Voltar ao site</NuxtLink>
    <p class="eyebrow">Legal</p>
    <h1>{{ titulo }}</h1>
    <p class="upd">{{ atualizacao }}</p>
    <slot />
  </main>
</template>

<style>
.site .legal {
  max-width: 46rem;
  margin: 0 auto;
  padding: clamp(7rem, 12vw, 9rem) var(--pad) clamp(3rem, 8vw, 6rem);
  line-height: 1.7;
}

.site .legal .voltar {
  display: inline-block;
  margin-bottom: 2rem;
  padding: 0.4rem 0;
  font-size: 0.8rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  text-decoration: none;
  color: var(--muted);
}

.site .legal .voltar:hover {
  color: var(--ink);
}

.site .legal h1 {
  font: 800 clamp(2.2rem, 5vw, 3.4rem) / 1.1 var(--serif);
  margin-bottom: 1rem;
}

.site .legal .upd {
  color: var(--muted);
  font-size: 0.9rem;
  margin-bottom: 2.5rem;
}

.site .legal h2 {
  font: 700 1.4rem/1.3 var(--serif);
  margin: 2.5rem 0 0.75rem;
}

.site .legal p,
.site .legal li {
  color: #d6cfbf;
}

.site .legal p + p,
.site .legal ul {
  margin-top: 0.9rem;
}

.site .legal ul {
  padding-left: 1.25rem;
}

.site .legal li + li {
  margin-top: 0.35rem;
}

.site .legal a:not(.voltar) {
  color: var(--accent);
}

.site .legal table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 1rem;
  font-size: 0.95rem;
}

.site .legal th,
.site .legal td {
  text-align: left;
  padding: 0.7rem 0.75rem;
  border-bottom: 1px solid var(--line);
  vertical-align: top;
  color: #d6cfbf;
}

.site .legal th {
  color: var(--accent);
  font-weight: 500;
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.site .legal .aviso {
  margin-top: 3rem;
  padding: 1rem 1.25rem;
  border: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.9rem;
}
</style>
