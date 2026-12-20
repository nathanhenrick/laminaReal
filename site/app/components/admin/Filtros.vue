<script setup lang="ts">
/** Painel recolhido de filtros das listas. */
defineProps<{ filtros: { campo: string; rotulo: string; todos: string; opcoes: { valor: string; rotulo: string }[] }[] }>()
const valores = defineModel<Record<string, string>>({ required: true })

const aberto = ref(false)
const ativos = computed(() => Object.values(valores.value).filter(Boolean).length)

const mudar = (campo: string, evento: Event) =>
  (valores.value = { ...valores.value, [campo]: (evento.target as HTMLSelectElement).value })
</script>

<template>
  <div class="filtros">
    <button type="button" class="alternar" :class="{ aberto }" :aria-expanded="aberto" @click="aberto = !aberto">
      <i class="bi bi-sliders" aria-hidden="true" />
      Filtros avançados
      <span v-if="ativos" class="contagem">{{ ativos }}</span>
      <i class="bi" :class="aberto ? 'bi-chevron-up' : 'bi-chevron-down'" aria-hidden="true" />
    </button>

    <div v-show="aberto" class="gaveta">
      <select
        v-for="filtro in filtros"
        :key="filtro.campo"
        :value="valores[filtro.campo] ?? ''"
        :aria-label="filtro.rotulo"
        @change="mudar(filtro.campo, $event)"
      >
        <option value="">{{ filtro.todos }}</option>
        <option v-for="opcao in filtro.opcoes" :key="opcao.valor" :value="opcao.valor">{{ opcao.rotulo }}</option>
      </select>
      <button v-if="ativos" type="button" class="limpar" @click="valores = {}">
        <i class="bi bi-x-circle" aria-hidden="true" /> Limpar filtros
      </button>
    </div>
  </div>
</template>

<style scoped>
.filtros {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  margin-bottom: 16px;
}

.alternar {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border: 1px solid var(--ouro);
  border-radius: 8px;
  background: transparent;
  color: var(--ouro);
  font: 600 14px/1.2 var(--sans);
  cursor: pointer;
  transition:
    background-color 0.3s ease,
    color 0.3s ease,
    border-color 0.3s ease;
}

.alternar.aberto,
.alternar:hover {
  background: var(--ouro);
  color: var(--sobre-ouro);
}

.contagem {
  min-width: 20px;
  border-radius: 999px;
  background: var(--fundo);
  color: var(--ouro);
  font-size: 12px;
  line-height: 20px;
}

.gaveta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  align-self: stretch;
  gap: 10px;
  margin-top: 12px;
  padding: 14px;
  border: 1px solid var(--linha);
  border-radius: 12px;
  background: var(--superficie-2);
}

select {
  flex: 1 1 180px;
  max-width: 260px;
  min-height: 34px;
  padding: 4px 8px;
  border: 1px solid var(--linha-forte);
  border-radius: 6px;
  background: var(--superficie);
  color: var(--tinta);
  font-size: 14px;
}

.limpar {
  margin-left: auto;
  padding: 0;
  border: 0;
  background: none;
  color: var(--ouro);
  font-size: 14px;
  cursor: pointer;
  transition: opacity 0.3s ease;
}

.limpar:hover {
  text-decoration: underline;
}

select,
::picker(select) {
  appearance: base-select;
}

select::picker-icon {
  color: var(--ouro);
}

::picker(select) {
  padding: 4px;
  border: 1px solid var(--ouro);
  border-radius: 8px;
  background: var(--superficie);
}

select option {
  padding: 8px 12px;
  border-radius: 4px;
  background: transparent;
  color: var(--tinta);
}

select option:hover,
select option:focus-visible {
  background: var(--ouro);
  color: var(--sobre-ouro);
}

select option:checked {
  color: var(--ouro-hi);
  font-weight: 600;
}

select option:checked:hover {
  color: var(--sobre-ouro);
}

select option::checkmark {
  display: none;
}
</style>
