<script setup lang="ts">
import { reais, linhasDeHorario } from '~/utils/formatar'

const site = useSiteStore()
const rota = useRoute()

const barbeiro = computed(() => site.barbeiros.find((b) => String(b.id) === String(rota.params.id)))
const naoAchou = computed(() => site.carregado && !barbeiro.value)
const horarios = computed(() => linhasDeHorario(site.empresa.horarios))

useSeo('Barbeiro | Lâmina Real', 'Conheça o barbeiro da Lâmina Real, em Umuarama-PR, e agende seu horário.')
useHead({ title: computed(() => (barbeiro.value ? `${barbeiro.value.nome} | Lâmina Real` : 'Barbeiro | Lâmina Real')) })
</script>

<template>
  <main id="topo" class="sec perfil">
    <NuxtLink class="perfil-voltar" to="/#barbeiros">
      <span aria-hidden="true">←</span> Voltar aos barbeiros
    </NuxtLink>

    <div v-if="!site.carregado" class="perfil-grade placeholder-glow" role="status" aria-label="Carregando barbeiro">
      <span class="placeholder perfil-foto" />
      <div><h1><span class="placeholder" style="width: 14rem" /></h1></div>
    </div>

    <div v-else-if="naoAchou" class="perfil-vazio">
      <h1>Barbeiro não encontrado</h1>
      <p>Esse perfil não existe ou saiu do ar.</p>
      <UiBotao to="/#barbeiros">Ver todos os barbeiros</UiBotao>
    </div>

    <article v-else-if="barbeiro" class="perfil-grade">
      <img
        v-if="barbeiro.foto_url"
        class="perfil-foto"
        :src="barbeiro.foto_url"
        :alt="`Foto de ${barbeiro.nome}, barbeiro`"
        width="800"
        height="1000"
      >
      <div v-else class="perfil-foto perfil-sem-foto" role="img" :aria-label="`${barbeiro.nome}, barbeiro, sem foto`">
        {{ barbeiro.nome.charAt(0) }}
      </div>

      <div class="perfil-info">
        <p class="eyebrow">Barbeiro · Lâmina Real</p>
        <h1>{{ barbeiro.nome }}</h1>
        <p v-if="barbeiro.especialidade" class="perfil-espec">{{ barbeiro.especialidade }}</p>

        <h2>Serviços</h2>
        <ul class="perfil-lista">
          <li v-for="s in site.servicos" :key="s.id">
            <span>{{ s.nome }} <small>{{ s.duracao_min }} min</small></span>
            <b>{{ reais(s.preco) }}</b>
          </li>
        </ul>

        <template v-if="horarios.length">
          <h2>Horário de atendimento</h2>
          <ul class="perfil-lista perfil-lista--simples">
            <li v-for="linha in horarios" :key="linha">{{ linha }}</li>
          </ul>
        </template>

        <UiBotao class="perfil-cta" to="/#agendar">Agendar horário</UiBotao>
      </div>
    </article>
  </main>
</template>
