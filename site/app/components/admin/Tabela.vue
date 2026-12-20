<script setup lang="ts">
import type { ColunaTabela } from '~/utils/admin-recursos'

type Linha = Record<string, unknown>

defineProps<{
  colunas: ColunaTabela[]
  linhas: Linha[]
  campoNome: string
  vazio: string
  base?: string
  filtrando?: boolean
}>()
defineEmits<{ excluir: [linha: Linha]; limpar: [] }>()

const ROTULO_STATUS: Record<string, string> = { pendente: 'Pendente', confirmado: 'Confirmado', cancelado: 'Cancelado' }
const CLASSE_STATUS: Record<string, string> = { pendente: 'etiqueta--pendente', confirmado: 'etiqueta--sim', cancelado: 'etiqueta--nao' }
</script>

<template>
  <table>
    <thead>
      <tr>
        <th class="meio" scope="col">Código</th>
        <th v-for="coluna in colunas" :key="coluna.campo" scope="col" :class="{ meio: coluna.tipo }">{{ coluna.rotulo }}</th>
        <th class="fim direita" scope="col">Ações</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="linha in linhas" :key="String(linha.id)">
        <td class="meio" data-rotulo="Código">{{ linha.id }}</td>
        <td v-for="coluna in colunas" :key="coluna.campo" :data-rotulo="coluna.rotulo" :class="{ meio: coluna.tipo }">
          <img v-if="coluna.tipo === 'imagem' && linha[coluna.campo]" :src="String(linha[coluna.campo])" alt="" width="48" height="60" loading="lazy">
          <span v-else-if="coluna.tipo === 'booleano'" class="etiqueta" :class="linha[coluna.campo] ? 'etiqueta--sim' : 'etiqueta--nao'">{{ linha[coluna.campo] ? 'Sim' : 'Não' }}</span>
          <span v-else-if="coluna.tipo === 'status'" class="etiqueta" :class="CLASSE_STATUS[String(linha[coluna.campo])]">{{ ROTULO_STATUS[String(linha[coluna.campo])] ?? linha[coluna.campo] }}</span>
          <span v-else-if="coluna.tipo === 'moeda'">{{ reais(Number(linha[coluna.campo] ?? 0)) }}</span>
          <span v-else-if="coluna.tipo === 'minutos'">{{ linha[coluna.campo] }} min</span>
          <span v-else-if="coluna.tipo === 'data' && linha[coluna.campo]">{{ dataPorExtenso(String(linha[coluna.campo])) }}</span>
          <span v-else>{{ linha[coluna.campo] ?? '—' }}</span>
        </td>
        <td class="fim acoes">
          <div>
            <slot name="acoes" :linha="linha">
              <AdminAcaoBotao icone="bi-pencil" :rotulo="`Editar ${linha[campoNome]}`" :para="`${base}/${linha.id}`" />
              <AdminAcaoBotao icone="bi-trash" :rotulo="`Excluir ${linha[campoNome]}`" perigo @acao="$emit('excluir', linha)" />
            </slot>
          </div>
        </td>
      </tr>
      <tr v-if="!linhas.length" class="nada">
        <td :colspan="colunas.length + 2">
          <p class="vazio-titulo">{{ vazio }}</p>
          <p class="vazio-texto">{{ filtrando ? 'Tente outra palavra ou limpe a pesquisa e os filtros.' : 'Quando houver cadastro, aparece aqui.' }}</p>
          <button v-if="filtrando" type="button" class="painel-botao" @click="$emit('limpar')">Limpar pesquisa e filtros</button>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

th,
td {
  padding: 8px;
  border-bottom: 1px solid var(--linha);
  text-align: left;
  vertical-align: middle;
}

th {
  font-weight: 700;
  color: var(--ouro);
}

.meio {
  text-align: center;
}

.direita {
  text-align: right;
}

.fim {
  width: 1%;
  white-space: nowrap;
  padding-right: 16px;
}

tbody tr:nth-child(odd) {
  background: rgba(242, 234, 216, 0.03);
}

tbody tr:hover {
  background: rgba(201, 164, 92, 0.08);
}

.nada td {
  padding: 24px 16px;
  text-align: center;
}

.vazio-titulo {
  font: 700 18px/1.3 var(--serif);
}

.vazio-texto {
  margin: 6px 0 14px;
  color: var(--suave);
}

img {
  display: block;
  width: 48px;
  height: 60px;
  margin: 0 auto;
  object-fit: cover;
  object-position: center 22%;
  border-radius: 4px;
}

.acoes {
  text-align: right;
}

.acoes div {
  display: inline-flex;
  justify-content: flex-end;
  gap: 8px;
}

/* Celular e tablet: cada linha vira um cartão "chave: valor". */
@media (max-width: 899px) {
  table,
  tbody,
  tr,
  td {
    display: block;
  }

  thead {
    display: none;
  }

  tbody tr,
  tbody tr:nth-child(odd),
  tbody tr:hover {
    margin-bottom: 8px;
    padding: 14px;
    border: 1px solid var(--linha);
    border-radius: 8px;
    background: var(--superficie-2);
  }

  td,
  td.meio,
  td.fim {
    width: auto;
    padding: 2px 0;
    border: 0;
    overflow: hidden;
    text-align: left;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  td[data-rotulo]::before {
    content: attr(data-rotulo) ': ';
    font-weight: 600;
  }

  img {
    display: inline-block;
    margin: 0;
    vertical-align: middle;
  }

  td.acoes {
    padding-top: 8px;
    overflow: visible;
    text-align: right;
  }

  .nada td {
    text-align: center;
  }
}
</style>
