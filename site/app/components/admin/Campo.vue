<script setup lang="ts">
import type { CampoFormulario } from '~/utils/formulario'

const props = defineProps<{ campo: CampoFormulario; erro?: string; criando?: boolean; imagemAtual?: string }>()
const valor = defineModel<any>()

const id = computed(() => `campo-${props.campo.nome}`)
const obrigatorio = computed(() => props.campo.obrigatorio || (props.criando && props.campo.obrigatorioAoCriar))
const descricao = computed(() => [props.campo.dica && `${id.value}-dica`, props.erro && `${id.value}-erro`].filter(Boolean).join(' ') || undefined)
const tipoEntrada = computed(() => ({ numero: 'number', email: 'email', senha: 'password', data: 'date' })[props.campo.tipo as string] ?? 'text')
</script>

<template>
  <div class="campo">
    <label v-if="campo.tipo === 'booleano'" class="marcar">
      <input :id="id" v-model="valor" type="checkbox">
      {{ campo.rotulo }}
    </label>

    <template v-else>
      <label :for="id" class="rotulo">{{ campo.rotulo }}<span v-if="obrigatorio" class="req" aria-hidden="true"> *</span></label>

      <AdminHorarios v-if="campo.tipo === 'horarios'" :id="id" v-model="valor" :descrito-por="descricao" />
      <textarea
        v-else-if="campo.tipo === 'area' || campo.tipo === 'linhas'"
        :id="id"
        v-model="valor"
        :rows="campo.tipo === 'linhas' ? 5 : 4"
        :maxlength="campo.maximo"
        :required="obrigatorio"
        :aria-describedby="descricao"
        :aria-invalid="!!erro"
      />
      <select v-else-if="campo.tipo === 'selecao'" :id="id" v-model="valor" :required="obrigatorio" :aria-describedby="descricao">
        <option value="" disabled>Escolha</option>
        <option v-for="opcao in campo.opcoes" :key="opcao.valor" :value="opcao.valor">{{ opcao.rotulo }}</option>
      </select>
      <AdminUploadImagem v-else-if="campo.tipo === 'imagem'" :id="id" v-model="valor" :atual="imagemAtual" :obrigatorio="obrigatorio" :descrito-por="descricao" />
      <div v-else class="com-icone">
        <i v-if="campo.icone" class="bi" :class="campo.icone" aria-hidden="true" />
        <input
          :id="id"
          v-model="valor"
          :type="tipoEntrada"
          :inputmode="campo.tipo === 'moeda' ? 'decimal' : undefined"
          :min="campo.tipo === 'numero' ? 0 : undefined"
          :maxlength="campo.maximo"
          :required="obrigatorio"
          :autocomplete="campo.tipo === 'senha' ? 'new-password' : 'off'"
          :aria-describedby="descricao"
          :aria-invalid="!!erro"
        >
      </div>
    </template>

    <p v-if="campo.dica" :id="`${id}-dica`" class="dica">{{ campo.dica }}</p>
    <p v-if="erro" :id="`${id}-erro`" class="erro" role="alert">{{ erro }}</p>
  </div>
</template>

<style scoped>
.campo {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.rotulo {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--tinta);
  text-transform: uppercase;
}

.req {
  color: var(--erro);
}

.com-icone {
  position: relative;
  display: flex;
  align-items: center;
}

.com-icone i {
  position: absolute;
  left: 12px;
  color: var(--ouro);
  font-size: 14px;
  pointer-events: none;
}

.com-icone i + input {
  padding-left: 36px;
}

input:not([type='checkbox'], [type='file']),
select,
textarea {
  width: 100%;
  min-height: 44px;
  padding: 8px 12px;
  border: 1px solid var(--linha-forte);
  border-radius: 6px;
  background: var(--superficie-2);
  color: var(--tinta);
  font: 14px/1.4 var(--sans);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

select option {
  background: var(--superficie);
  color: var(--tinta);
}

textarea {
  resize: vertical;
}

input:not([type='checkbox'], [type='file']):focus,
select:focus,
textarea:focus {
  border-color: var(--ouro);
  box-shadow: 0 0 0 3px rgba(201, 164, 92, 0.25);
}

[aria-invalid='true'] {
  border-color: var(--erro) !important;
}

.marcar {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  font-weight: 500;
  cursor: pointer;
}

.marcar input {
  width: 18px;
  height: 18px;
  accent-color: var(--ouro);
}

.dica {
  font-size: 12px;
  color: var(--suave);
}

.erro {
  font-size: 12px;
  color: var(--erro);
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
