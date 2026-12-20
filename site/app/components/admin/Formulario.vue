<script setup lang="ts">
import type { CampoFormulario, Valores } from '~/utils/formulario'

const props = defineProps<{
  titulo: string
  campos: CampoFormulario[]
  erros: Record<string, string>
  salvando: boolean
  carregando?: boolean
  criando?: boolean
  registro?: Valores
  voltar?: string
  textoSalvar?: string
}>()
defineEmits<{ salvar: [] }>()
const valores = defineModel<Valores>({ required: true })

const ICONES_SECAO: Record<string, string> = {
  Exibição: 'bi-eye',
  Identidade: 'bi-shop',
  Contato: 'bi-telephone',
  Endereço: 'bi-geo-alt',
  Atendimento: 'bi-clock',
  Início: 'bi-house',
  Serviços: 'bi-scissors',
  Barbeiros: 'bi-people',
  Agendamento: 'bi-calendar-check',
  Rodapé: 'bi-layout-text-window-reverse',
}

// Campos seguidos com a mesma seção ficam sob o mesmo subtítulo.
const secoes = computed(() => {
  const lista: { titulo: string; icone: string; campos: CampoFormulario[] }[] = []

  for (const campo of props.campos) {
    const titulo = campo.secao ?? 'Conteúdo'
    const ultima = lista.at(-1)
    if (ultima?.titulo === titulo) ultima.campos.push(campo)
    else lista.push({ titulo, icone: ICONES_SECAO[titulo] ?? 'bi-info-circle', campos: [campo] })
  }

  return lista
})
</script>

<template>
  <form class="formulario" @submit.prevent="$emit('salvar')">
    <div class="topo">
      <h1>
        <i class="bi" :class="criando ? 'bi-plus-circle' : 'bi-pencil-square'" aria-hidden="true" />
        {{ titulo }}
      </h1>
    </div>

    <div class="corpo">
      <div v-if="carregando" class="grade placeholder-glow" role="status" aria-label="Carregando">
        <div v-for="n in 3" :key="n" aria-hidden="true">
          <span class="placeholder esqueleto-rotulo" />
          <span class="placeholder esqueleto-campo" />
        </div>
      </div>

      <template v-else>
        <fieldset v-for="secao in secoes" :key="secao.titulo">
          <legend><i class="bi" :class="secao.icone" aria-hidden="true" /> {{ secao.titulo }}</legend>
          <div class="grade">
            <AdminCampo
              v-for="campo in secao.campos"
              :key="campo.nome"
              v-model="valores[campo.nome]"
              :class="`largura-${campo.largura ?? 'inteira'}`"
              :campo="campo"
              :erro="erros[campo.nome]"
              :criando="criando"
              :imagem-atual="campo.atual ? (registro?.[campo.atual] as string | undefined) : undefined"
            />
          </div>
        </fieldset>
      </template>

      <div class="acoes">
        <NuxtLink v-if="voltar" :to="voltar" class="cancelar">
          <i class="bi bi-x-circle" aria-hidden="true" /> Cancelar
        </NuxtLink>
        <UiBotao class="painel-botao" :carregando="salvando" :desabilitado="carregando">
          <i class="bi bi-check-circle" aria-hidden="true" /> {{ textoSalvar ?? 'Salvar alterações' }}
        </UiBotao>
      </div>
    </div>
  </form>
</template>

<style scoped>
.formulario {
  max-width: 1100px;
  margin: 0 auto;
  overflow: hidden;
  border: 1px solid var(--linha);
  border-radius: 8px;
  background: var(--superficie);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
}

.topo {
  padding: 16px 20px;
  border-bottom: 1px solid rgba(201, 164, 92, 0.4);
  background: var(--superficie-2);
}

h1 {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--ouro);
  font: 700 20px/1.3 var(--sans);
  text-transform: uppercase;
}

.corpo {
  padding: 24px;
}

fieldset {
  min-width: 0;
  margin: 0 0 24px;
  padding: 0;
  border: 0;
}

legend {
  width: 100%;
  margin-bottom: 16px;
  padding: 0 0 10px;
  border-bottom: 2px solid var(--linha);
  color: var(--ouro);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.grade {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  align-items: start;
  gap: 16px;
}

.grade > * {
  grid-column: 1 / -1;
}

@media (min-width: 768px) {
  .grade > .largura-metade {
    grid-column: span 3;
  }

  .grade > .largura-terco {
    grid-column: span 2;
  }
}

.acoes {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 32px;
  padding-top: 20px;
  border-top: 1px solid var(--linha);
}

.cancelar {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 38px;
  padding: 4px 22px;
  border: 1px solid var(--linha-forte);
  border-radius: 6px;
  color: var(--suave);
  font-weight: 600;
  text-decoration: none;
}

.cancelar:hover {
  background: rgba(242, 234, 216, 0.06);
}

.esqueleto-rotulo {
  display: block;
  width: 140px;
  height: 14px;
  margin-bottom: 8px;
  border-radius: 4px;
  color: var(--suave);
}

.esqueleto-campo {
  display: block;
  height: 44px;
  border-radius: 6px;
  color: var(--suave);
}

@media (max-width: 575px) {
  .corpo {
    padding: 16px;
  }

  .acoes > * {
    flex: 1;
    justify-content: center;
  }
}
</style>
