<script setup lang="ts">
import type { Agendamento, StatusAgendamento } from '~/types'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Lâmina Real | Painel' })

const { chamar } = useApiAdmin()
const aviso = useAviso()

const agendamentos = ref<Agendamento[]>([])
const totalServicos = ref(0)
const totalBarbeiros = ref(0)
const carregando = ref(true)
const erro = ref('')

const hoje = dataIso(new Date())
const mais = (dias: number) => {
  const d = new Date()
  d.setDate(d.getDate() + dias)

  return dataIso(d)
}

onMounted(async () => {
  try {
    const [ags, servicos, barbeiros] = await Promise.all([
      chamar<{ data: Agendamento[] }>('/agendamentos', { query: { por_pagina: '100' } }),
      chamar<unknown[]>('/servicos'),
      chamar<unknown[]>('/barbeiros'),
    ])
    agendamentos.value = ags.data
    totalServicos.value = servicos.length
    totalBarbeiros.value = barbeiros.length
  } catch (e) {
    erro.value = mensagemDeErro(e)
  } finally {
    carregando.value = false
  }
})

const ativos = computed(() => agendamentos.value.filter((a) => a.status !== 'cancelado'))
const porHora = (a: Agendamento, b: Agendamento) => `${a.dia} ${a.hora}`.localeCompare(`${b.dia} ${b.hora}`)

const agendaHoje = computed(() => ativos.value.filter((a) => a.dia === hoje).sort(porHora))
const pendentes = computed(() => agendamentos.value.filter((a) => a.status === 'pendente' && a.dia >= hoje).sort(porHora))
const confirmados = computed(() => agendamentos.value.filter((a) => a.status === 'confirmado').length)

const agora = new Date().toTimeString().slice(0, 5)
const proximo = computed(() => agendaHoje.value.find((a) => a.hora >= agora) ?? null)

const saudacao = computed(() => {
  const h = new Date().getHours()

  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'
})
const dataExtenso = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

/** Próximos 7 dias, para ver onde a agenda está cheia. */
const semana = computed(() => {
  const dias = Array.from({ length: 7 }, (_, i) => {
    const iso = mais(i)
    const d = new Date(`${iso}T12:00:00`)

    return {
      iso,
      sigla: new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(d).replace('.', ''),
      numero: d.getDate(),
      total: ativos.value.filter((a) => a.dia === iso).length,
    }
  })
  const maximo = Math.max(1, ...dias.map((d) => d.total))

  return dias.map((d) => ({ ...d, altura: d.total ? Math.max(12, Math.round((d.total / maximo) * 100)) : 4 }))
})

/** Serviços mais pedidos. */
const ranking = computed(() => {
  const conta = new Map<string, number>()
  for (const a of ativos.value) {
    const nome = a.servico ?? `Serviço ${a.servico_id}`
    conta.set(nome, (conta.get(nome) ?? 0) + 1)
  }
  const lista = [...conta.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4)
  const topo = lista[0]?.[1] ?? 1

  return lista.map(([nome, total]) => ({ nome, total, largura: Math.round((total / topo) * 100) }))
})

const zap = (a: Agendamento) => `https://wa.me/55${apenasDigitos(a.whatsapp)}`

async function mudar(a: Agendamento, status: Exclude<StatusAgendamento, 'pendente'>) {
  try {
    await chamar(`/agendamentos/${a.id}/${status === 'confirmado' ? 'confirmar' : 'cancelar'}`, { method: 'PATCH' })
    a.status = status
    aviso.sucesso(status === 'confirmado' ? 'Agendamento confirmado.' : 'Agendamento cancelado.')
  } catch (e) {
    aviso.erro(mensagemDeErro(e))
  }
}

const diaCurto = (iso: string) => (iso === hoje ? 'Hoje' : iso === mais(1) ? 'Amanhã' : dataPorExtenso(iso))
</script>

<template>
  <div class="painel-inicio">
    <div v-if="carregando" class="placeholder-glow" role="status" aria-label="Carregando">
      <span class="placeholder" style="display: block; width: 100%; height: 190px; margin-bottom: 16px" />
      <span class="placeholder" style="display: block; width: 100%; height: 320px" />
    </div>
    <p v-else-if="erro" role="alert" class="erro">{{ erro }}</p>

    <template v-else>
      <section class="topo" aria-labelledby="ola">
        <span class="faixa" aria-hidden="true" />
        <div class="topo-texto">
          <p class="data">{{ dataExtenso }}</p>
          <h1 id="ola">{{ saudacao }}.</h1>
          <p class="resumo">
            <template v-if="agendaHoje.length">
              Hoje a cadeira tem <strong>{{ agendaHoje.length }} {{ agendaHoje.length === 1 ? 'cliente' : 'clientes' }}</strong>.
              <template v-if="proximo">Próximo: <strong>{{ proximo.hora }}</strong>, {{ proximo.nome }}.</template>
              <template v-else>O último já passou.</template>
            </template>
            <template v-else>Nenhum cliente marcado para hoje.</template>
          </p>
          <div class="atalhos">
            <NuxtLink to="/admin/agendamentos" class="painel-botao">Ver agenda completa</NuxtLink>
            <NuxtLink to="/" class="painel-botao painel-botao--contorno">Ver o site</NuxtLink>
          </div>
        </div>
        <dl class="numeros">
          <div><dt>Hoje</dt><dd>{{ agendaHoje.length }}</dd></div>
          <div :class="{ alerta: pendentes.length }"><dt>Pendentes</dt><dd>{{ pendentes.length }}</dd></div>
          <div><dt>Confirmados</dt><dd>{{ confirmados }}</dd></div>
        </dl>
      </section>

      <div class="colunas">
        <section class="bloco" aria-labelledby="t-hoje">
          <h2 id="t-hoje">Agenda de hoje</h2>
          <ol v-if="agendaHoje.length" class="linha-tempo">
            <li v-for="a in agendaHoje" :key="a.id" :class="{ passou: a.hora < agora }">
              <time class="hora">{{ a.hora }}</time>
              <span class="ponto" :class="`s-${a.status}`" aria-hidden="true" />
              <div class="quem">
                <strong>{{ a.nome }}</strong>
                <span>{{ a.servico ?? `Serviço ${a.servico_id}` }}</span>
              </div>
              <span class="etiqueta" :class="a.status === 'confirmado' ? 'etiqueta--sim' : 'etiqueta--pendente'">{{ a.status === 'confirmado' ? 'Confirmado' : 'Pendente' }}</span>
            </li>
          </ol>
          <p v-else class="vazio">Dia livre. Nenhum horário marcado.</p>
        </section>

        <section class="bloco" aria-labelledby="t-fila">
          <h2 id="t-fila">Aguardando confirmação <span v-if="pendentes.length" class="contagem">{{ pendentes.length }}</span></h2>
          <ul v-if="pendentes.length" class="fila">
            <li v-for="a in pendentes.slice(0, 5)" :key="a.id">
              <div class="quem">
                <strong>{{ a.nome }}</strong>
                <span>{{ diaCurto(a.dia) }}, {{ a.hora }} · {{ a.servico ?? `Serviço ${a.servico_id}` }}</span>
              </div>
              <div class="acoes">
                <AdminAcaoBotao icone="bi-check-lg" :rotulo="`Confirmar ${a.nome}`" @acao="mudar(a, 'confirmado')" />
                <AdminAcaoBotao icone="bi-x-lg" :rotulo="`Cancelar ${a.nome}`" perigo @acao="mudar(a, 'cancelado')" />
                <a class="painel-botao painel-botao--verde zap" :href="zap(a)" target="_blank" rel="noopener" :aria-label="`Chamar ${a.nome} no WhatsApp`" title="WhatsApp"><i class="bi bi-whatsapp" aria-hidden="true" /></a>
              </div>
            </li>
          </ul>
          <p v-else class="vazio">Tudo confirmado. Nada na fila.</p>
        </section>
      </div>

      <div class="colunas colunas--baixo">
        <section class="bloco" aria-labelledby="t-semana">
          <h2 id="t-semana">Próximos 7 dias</h2>
          <ol class="semana">
            <li v-for="d in semana" :key="d.iso" :class="{ hoje: d.iso === hoje }">
              <span class="valor">{{ d.total }}</span>
              <span class="coluna"><span class="barra" :style="{ height: `${d.altura}%` }" /></span>
              <span class="rot">{{ d.sigla }} <b>{{ d.numero }}</b></span>
            </li>
          </ol>
        </section>

        <section class="bloco" aria-labelledby="t-top">
          <h2 id="t-top">Mais pedidos</h2>
          <ul v-if="ranking.length" class="ranking">
            <li v-for="(r, i) in ranking" :key="r.nome">
              <span class="pos">{{ i + 1 }}</span>
              <div class="info">
                <span class="nome">{{ r.nome }}</span>
                <span class="trilho"><span class="enche" :style="{ width: `${r.largura}%` }" /></span>
              </div>
              <span class="qtd">{{ r.total }}</span>
            </li>
          </ul>
          <p v-else class="vazio">Sem dados ainda.</p>
          <div class="rodape-bloco">
            <NuxtLink to="/admin/servicos"><strong>{{ totalServicos }}</strong> serviços</NuxtLink>
            <NuxtLink to="/admin/barbeiros"><strong>{{ totalBarbeiros }}</strong> barbeiros</NuxtLink>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
.topo {
  position: relative;
  display: grid;
  gap: 24px;
  margin-bottom: 20px;
  padding: 36px 28px 28px;
  overflow: hidden;
  border: 1px solid var(--linha-forte);
  border-radius: 12px;
  background: radial-gradient(40rem 14rem at 0% 0%, var(--ouro-suave), transparent 70%), var(--superficie);
}

.faixa {
  position: absolute;
  inset: 0 0 auto;
  height: 8px;
  background: repeating-linear-gradient(135deg, #b3202a 0 10px, #f2ead8 10px 20px, #1f4fa3 20px 30px, #f2ead8 30px 40px);
}

.data {
  font-size: 13px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ouro);
}

.topo h1 {
  margin: 4px 0 8px;
  font-size: clamp(34px, 5vw, 52px);
  line-height: 1.05;
  color: var(--tinta);
}

.resumo {
  max-width: 34rem;
  color: var(--suave);
  font-size: 17px;
  line-height: 1.5;
}

.resumo strong {
  color: var(--tinta);
}

.atalhos {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
}

.numeros {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  margin: 0;
  overflow: hidden;
  border: 1px solid var(--linha);
  border-radius: 10px;
  background: var(--linha);
}

.numeros div {
  padding: 14px 16px;
  background: var(--superficie);
}

.numeros dt {
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--suave);
}

.numeros dd {
  margin: 2px 0 0;
  font: 800 clamp(30px, 4vw, 44px) / 1 var(--serif);
  color: var(--tinta);
}

.numeros .alerta dd {
  color: var(--ouro-hi);
}

.colunas {
  display: grid;
  gap: 20px;
  margin-bottom: 20px;
}

.bloco {
  min-width: 0;
  padding: 22px;
  border: 1px solid var(--linha);
  border-radius: 12px;
  background: var(--superficie);
}

.bloco h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  font-size: 20px;
  color: var(--tinta);
}

.contagem {
  display: inline-grid;
  place-items: center;
  min-width: 24px;
  height: 24px;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--ouro);
  color: var(--sobre-ouro);
  font: 700 13px var(--sans);
}

.vazio {
  padding: 24px 0;
  color: var(--suave);
  text-align: center;
}

.linha-tempo {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
}

.linha-tempo li {
  position: relative;
  display: grid;
  grid-template-columns: 52px 14px 1fr auto;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--linha);
}

.linha-tempo li:last-child {
  border-bottom: 0;
}

.linha-tempo li.passou {
  opacity: 0.5;
}

.hora {
  font: 700 17px var(--sans);
  color: var(--tinta);
}

.ponto {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--suave);
  box-shadow: 0 0 0 4px var(--realce);
}

.ponto.s-confirmado {
  background: #1f7a43;
}

.ponto.s-pendente {
  background: #c9861f;
}

.quem {
  display: grid;
  min-width: 0;
}

.quem strong {
  color: var(--tinta);
  overflow-wrap: anywhere;
}

.quem span {
  font-size: 13px;
  color: var(--suave);
}

.fila {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.fila li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 14px;
  padding: 12px 14px;
  border: 1px solid var(--linha);
  border-left: 3px solid var(--ouro);
  border-radius: 8px;
  background: var(--superficie-2);
}

.acoes {
  display: inline-flex;
  gap: 8px;
}

.zap {
  min-width: 44px;
  min-height: 38px;
  padding: 4px 11px;
  font-size: 16px;
}

.semana {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  height: 200px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.semana li {
  display: grid;
  grid-template-rows: auto 1fr auto;
  justify-items: center;
  gap: 6px;
  min-width: 0;
}

.semana .valor {
  font: 700 14px var(--sans);
  color: var(--tinta);
}

.semana .coluna {
  display: flex;
  align-items: flex-end;
  width: 100%;
  max-width: 44px;
  height: 100%;
  border-radius: 6px;
  background: var(--realce);
}

.semana .barra {
  width: 100%;
  border-radius: 6px;
  background: var(--suave);
  opacity: 0.55;
  transition: height 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.semana .hoje .barra {
  background: var(--ouro);
  opacity: 1;
}

.semana .rot {
  font-size: 12px;
  text-transform: capitalize;
  color: var(--suave);
}

.semana .rot b {
  display: block;
  text-align: center;
  color: var(--tinta);
}

.ranking {
  display: grid;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ranking li {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  align-items: center;
  gap: 12px;
}

.pos {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid var(--ouro);
  color: var(--ouro-hi);
  font: 700 13px var(--sans);
}

.info {
  display: grid;
  gap: 6px;
}

.nome {
  color: var(--tinta);
  font-size: 14px;
}

.trilho {
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--realce);
}

.enche {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: var(--ouro);
  transition: width 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.qtd {
  font: 700 16px var(--sans);
  color: var(--tinta);
}

.rodape-bloco {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--linha);
}

.rodape-bloco a {
  color: var(--suave);
  text-decoration: none;
  transition: color 0.2s ease;
}

.rodape-bloco a:hover {
  color: var(--ouro-hi);
}

.rodape-bloco strong {
  color: var(--tinta);
  font-size: 18px;
}

.erro {
  color: var(--erro);
}

@media (min-width: 900px) {
  .topo {
    grid-template-columns: 1fr minmax(300px, 380px);
    align-items: end;
  }

  .colunas {
    grid-template-columns: 1.15fr 1fr;
  }

  .colunas--baixo {
    grid-template-columns: 1.3fr 1fr;
  }
}

@media (max-width: 575px) {
  .topo {
    padding: 32px 18px 20px;
  }

  .bloco {
    padding: 18px 14px;
  }

  .linha-tempo li {
    grid-template-columns: 46px 12px 1fr;
  }

  .linha-tempo .etiqueta {
    grid-column: 3;
    justify-self: start;
  }
}

@media (prefers-reduced-motion: reduce) {
  .semana .barra,
  .enche,
  .rodape-bloco a {
    transition: none;
  }
}
</style>
