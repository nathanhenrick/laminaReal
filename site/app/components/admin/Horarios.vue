<script setup lang="ts">
import { DIAS_SEMANA } from '~/types'
import type { HorarioDia } from '~/types'

defineProps<{ id: string; descritoPor?: string }>()
const valor = defineModel<Record<string, HorarioDia>>({ required: true })

const NOMES: Record<string, string> = { segunda: 'Segunda', terca: 'Terça', quarta: 'Quarta', quinta: 'Quinta', sexta: 'Sexta', sabado: 'Sábado', domingo: 'Domingo' }
</script>

<template>
  <fieldset :id="id" class="horarios" :aria-describedby="descritoPor">
    <legend class="so-leitor">Horários por dia da semana</legend>
    <div v-for="dia in DIAS_SEMANA" :key="dia" class="dia">
      <label class="aberto">
        <input v-model="valor[dia]!.aberto" type="checkbox">
        {{ NOMES[dia] }}
      </label>
      <template v-if="valor[dia]?.aberto">
        <label class="hora"><span class="so-leitor">{{ NOMES[dia] }}, abre às</span><input v-model="valor[dia]!.abre" type="time" required></label>
        <span aria-hidden="true">às</span>
        <label class="hora"><span class="so-leitor">{{ NOMES[dia] }}, fecha às</span><input v-model="valor[dia]!.fecha" type="time" required></label>
      </template>
      <span v-else class="fechado">Fechado</span>
    </div>
  </fieldset>
</template>

<style scoped>
.horarios {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.dia {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 4px 12px;
  border: 1px solid var(--linha);
  border-radius: 6px;
  background: var(--superficie-2);
}

.aberto {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 140px;
  font-weight: 600;
  cursor: pointer;
}

.aberto input {
  width: 18px;
  height: 18px;
  accent-color: var(--ouro);
}

.hora input {
  min-height: 36px;
  padding: 4px 8px;
  border: 1px solid var(--linha-forte);
  border-radius: 6px;
  background: var(--superficie);
  color: var(--tinta);
  font: 14px var(--sans);
}

.hora input:focus {
  border-color: var(--ouro);
  box-shadow: 0 0 0 3px rgba(201, 164, 92, 0.25);
}

.fechado {
  color: var(--suave);
  font-size: 14px;
}
</style>
