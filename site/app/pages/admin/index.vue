<script setup lang="ts">
import type { Agendamento } from '~/types'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Lâmina Real | Painel' })

const { chamar } = useApiAdmin()
const total = ref({ pendentes: 0, confirmados: 0, hoje: 0, servicos: 0, barbeiros: 0 })
const carregando = ref(true)
const erro = ref('')

const hoje = dataIso(new Date())
const pagina = (query: Record<string, string>) => chamar<{ data: Agendamento[]; meta?: { total: number } }>('/agendamentos', { query: { por_pagina: '100', ...query } })

onMounted(async () => {
  try {
    const [pendentes, confirmados, doDia, servicos, barbeiros] = await Promise.all([
      pagina({ status: 'pendente', por_pagina: '1' }),
      pagina({ status: 'confirmado', por_pagina: '1' }),
      pagina({ dia: hoje }),
      chamar<unknown[]>('/servicos'),
      chamar<unknown[]>('/barbeiros'),
    ])
    total.value = {
      pendentes: pendentes.meta?.total ?? pendentes.data.length,
      confirmados: confirmados.meta?.total ?? confirmados.data.length,
      hoje: doDia.data.filter((a) => a.status !== 'cancelado').length,
      servicos: servicos.length,
      barbeiros: barbeiros.length,
    }
  } catch (e) {
    erro.value = mensagemDeErro(e)
  } finally {
    carregando.value = false
  }
})

const cartoes = computed(() => [
  { rotulo: 'Pendentes', valor: total.value.pendentes, para: '/admin/agendamentos', icone: 'bi-hourglass-split' },
  { rotulo: 'Confirmados', valor: total.value.confirmados, para: '/admin/agendamentos', icone: 'bi-calendar-check' },
  { rotulo: 'Para hoje', valor: total.value.hoje, para: '/admin/agendamentos', icone: 'bi-calendar-day' },
  { rotulo: 'Serviços', valor: total.value.servicos, para: '/admin/servicos', icone: 'bi-scissors' },
  { rotulo: 'Barbeiros', valor: total.value.barbeiros, para: '/admin/barbeiros', icone: 'bi-people' },
])
</script>

<template>
  <div>
    <AdminCabecalho titulo="Painel" />

    <div v-if="carregando" class="grade placeholder-glow" role="status" aria-label="Carregando">
      <div v-for="n in 5" :key="n" class="painel-cartao cartao" aria-hidden="true">
        <span class="placeholder icone-esq" />
        <span class="dados"><span class="placeholder" style="width: 90px; height: 12px" /><span class="placeholder" style="width: 40px; height: 22px" /></span>
      </div>
    </div>
    <p v-else-if="erro" role="alert" class="erro">{{ erro }}</p>
    <div v-else class="grade">
      <NuxtLink v-for="cartao in cartoes" :key="cartao.rotulo" :to="cartao.para" class="painel-cartao cartao">
        <span class="icone"><i class="bi" :class="cartao.icone" aria-hidden="true" /></span>
        <span class="dados">
          <span class="rotulo">{{ cartao.rotulo }}</span>
          <span class="numero">{{ cartao.valor }}</span>
        </span>
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.grade {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 576px) {
  .grade {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 992px) {
  .grade {
    grid-template-columns: repeat(3, 1fr);
  }
}

.cartao {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;
  color: var(--tinta);
  text-decoration: none;
  transition:
    translate 0.2s ease,
    box-shadow 0.2s ease;
}

@media (hover: hover) {
  .cartao:hover {
    translate: 0 -2px;
    box-shadow: 0 5px 12px rgba(0, 0, 0, 0.5);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cartao {
    transition: none;
  }
}

.icone,
.icone-esq {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 10px;
  background: var(--ouro-suave);
  color: var(--ouro);
  font-size: 22px;
}

.icone-esq {
  color: var(--suave);
}

.dados {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.rotulo {
  font-size: 12px;
  color: var(--suave);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.numero {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.2;
}

.erro {
  color: var(--erro);
}
</style>
