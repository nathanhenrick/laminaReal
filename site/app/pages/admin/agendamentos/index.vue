<script setup lang="ts">
import type { ColunaTabela } from '~/utils/admin-recursos'
import type { Agendamento, StatusAgendamento } from '~/types'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Lâmina Real | Agendamentos' })

const { chamar } = useApiAdmin()
const aviso = useAviso()

const linhas = ref<Agendamento[]>([])
const carregando = ref(true)
const busca = ref('')
const escolhidos = ref<Record<string, string>>({})

const colunas: ColunaTabela[] = [
  { campo: 'nome', rotulo: 'Cliente' },
  { campo: 'servico', rotulo: 'Serviço' },
  { campo: 'dia', rotulo: 'Dia', tipo: 'data' },
  { campo: 'hora', rotulo: 'Horário' },
  { campo: 'whatsapp', rotulo: 'WhatsApp' },
  { campo: 'status', rotulo: 'Status', tipo: 'status' },
]

const filtros = [
  {
    campo: 'status',
    rotulo: 'Filtrar por status',
    todos: 'Todos os status',
    opcoes: [{ valor: 'pendente', rotulo: 'Pendente' }, { valor: 'confirmado', rotulo: 'Confirmado' }, { valor: 'cancelado', rotulo: 'Cancelado' }],
  },
]

const simples = (texto: unknown) => String(texto ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

const comServico = computed(() =>
  linhas.value.map((a) => ({ ...a, servico: a.servico ?? `#${a.servico_id}`, whatsapp: a.whatsapp.includes('(') ? a.whatsapp : mascaraWhatsapp(a.whatsapp) })),
)

const visiveis = computed(() => {
  const termo = simples(busca.value.trim())

  return comServico.value.filter((linha) => {
    if (termo && !['nome', 'servico', 'whatsapp'].some((c) => simples((linha as Record<string, unknown>)[c]).includes(termo))) return false

    return Object.entries(escolhidos.value).every(([campo, valor]) => !valor || (linha as Record<string, unknown>)[campo] === valor)
  })
})

const filtrando = computed(() => !!busca.value.trim() || Object.values(escolhidos.value).some(Boolean))

function limpar() {
  busca.value = ''
  escolhidos.value = {}
}

async function carregar() {
  try {
    const ags = await chamar<{ data: Agendamento[] }>('/agendamentos', { query: { por_pagina: '100' } })
    linhas.value = [...ags.data].sort((a, b) => `${b.dia} ${b.hora}`.localeCompare(`${a.dia} ${a.hora}`))
  } catch (e) {
    aviso.erro(mensagemDeErro(e))
  } finally {
    carregando.value = false
  }
}

async function mudar(linha: Record<string, unknown>, status: Exclude<StatusAgendamento, 'pendente'>) {
  try {
    await chamar(`/agendamentos/${linha.id}/${status === 'confirmado' ? 'confirmar' : 'cancelar'}`, { method: 'PATCH' })
    const alvo = linhas.value.find((a) => a.id === linha.id)
    if (alvo) alvo.status = status
    aviso.sucesso(status === 'confirmado' ? 'Agendamento confirmado.' : 'Agendamento cancelado.')
  } catch (e) {
    aviso.erro(mensagemDeErro(e))
  }
}

const linkWhatsapp = (linha: Record<string, unknown>) => `https://wa.me/55${apenasDigitos(String(linha.whatsapp))}`

onMounted(carregar)
</script>

<template>
  <div>
    <AdminCabecalho titulo="Agendamentos" />

    <section class="painel-cartao">
      <div class="barra">
        <AdminBusca v-model="busca" />
      </div>

      <AdminFiltros v-model="escolhidos" :filtros="filtros" />

      <AdminCarregando v-if="carregando" />
      <AdminTabela
        v-else
        :colunas="colunas"
        :linhas="visiveis"
        campo-nome="nome"
        vazio="Nenhum agendamento encontrado"
        :filtrando="filtrando"
        @limpar="limpar"
      >
        <template #acoes="{ linha }">
          <a class="painel-botao painel-botao--contorno zap" :href="linkWhatsapp(linha)" target="_blank" rel="noopener noreferrer" :aria-label="`Chamar ${linha.nome} no WhatsApp`" title="Chamar no WhatsApp">
            <i class="bi bi-whatsapp" aria-hidden="true" />
          </a>
          <AdminAcaoBotao v-if="linha.status !== 'confirmado'" icone="bi-check-lg" :rotulo="`Confirmar ${linha.nome}`" @acao="mudar(linha, 'confirmado')" />
          <AdminAcaoBotao v-if="linha.status !== 'cancelado'" icone="bi-x-lg" :rotulo="`Cancelar ${linha.nome}`" perigo @acao="mudar(linha, 'cancelado')" />
        </template>
      </AdminTabela>
    </section>
  </div>
</template>

<style scoped>
.barra {
  display: flex;
  margin-bottom: 16px;
}

.zap {
  min-width: 44px;
  min-height: 38px;
  padding: 4px 11px;
  font-size: 16px;
}
</style>
