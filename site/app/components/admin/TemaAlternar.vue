<script setup lang="ts">
/** Tema do painel: botão que abre uma lista com claro, escuro e automático. */
const tema = useTema()
const aberto = ref(false)
const raiz = ref<HTMLElement>()

const OPCOES = [
  { valor: 'claro', rotulo: 'Claro' },
  { valor: 'escuro', rotulo: 'Escuro' },
  { valor: 'auto', rotulo: 'Automático' },
] as const

const atual = computed(() => OPCOES.find((o) => o.valor === tema.value)!)

function escolher(v: 'claro' | 'escuro' | 'auto') {
  tema.value = v
  aberto.value = false
}

function fora(e: Event) {
  if (raiz.value && !raiz.value.contains(e.target as Node)) aberto.value = false
}
function tecla(e: KeyboardEvent) {
  if (e.key === 'Escape' && aberto.value) {
    aberto.value = false
    raiz.value?.querySelector('button')?.focus()
  }
}
onMounted(() => {
  document.addEventListener('pointerdown', fora)
  document.addEventListener('keydown', tecla)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', fora)
  document.removeEventListener('keydown', tecla)
})
</script>

<template>
  <div ref="raiz" class="tema">
    <button type="button" class="tema-btn" aria-haspopup="menu" :aria-expanded="aberto" :aria-label="`Tema: ${atual.rotulo}. Abrir opções`" :title="`Tema: ${atual.rotulo}`" @click="aberto = !aberto">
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
    <ul v-show="aberto" class="tema-menu" role="menu" aria-label="Tema">
      <li v-for="o in OPCOES" :key="o.valor" role="none">
        <button type="button" role="menuitemradio" :aria-checked="tema === o.valor" :class="{ ativo: tema === o.valor }" @click="escolher(o.valor)">
          {{ o.rotulo }}
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.tema {
  position: relative;
}

.tema-btn {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 1px solid var(--linha-forte);
  border-radius: 8px;
  background: var(--superficie);
  color: var(--ouro);
  cursor: pointer;
  transition:
    background-color 0.25s ease,
    color 0.25s ease;
}

.tema-btn:hover {
  background: var(--ouro);
  color: var(--sobre-ouro);
}

.tema-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 150px;
  margin: 0;
  padding: 4px;
  list-style: none;
  border: 1px solid var(--ouro);
  border-radius: 8px;
  background: var(--superficie);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.3);
}

.tema-menu button {
  display: block;
  width: 100%;
  padding: 9px 12px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--tinta);
  font: 500 14px var(--sans);
  text-align: left;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.tema-menu button:hover {
  background: var(--ouro);
  color: var(--sobre-ouro);
}

.tema-menu button.ativo {
  color: var(--ouro-hi);
  font-weight: 700;
}

.tema-menu button.ativo:hover {
  color: var(--sobre-ouro);
}

.tema-btn:focus-visible,
.tema-menu button:focus-visible {
  outline: 2px solid var(--ouro);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .tema-btn,
  .tema-menu button {
    transition: none;
  }
}
</style>
