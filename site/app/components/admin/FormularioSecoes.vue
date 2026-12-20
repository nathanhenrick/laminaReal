<script setup lang="ts">
import type { CampoFormulario, Valores } from '~/utils/formulario'

/**
 * Formulário em seções numeradas, com índice fixo ao lado e barra de salvar no rodapé.
 * Usado nas telas de conteúdo (textos do site e dados da empresa). Os campos são os mesmos do AdminFormulario.
 */
const props = defineProps<{
  titulo: string
  subtitulo?: string
  campos: CampoFormulario[]
  erros: Record<string, string>
  salvando: boolean
  carregando?: boolean
  registro?: Valores
  textoSalvar?: string
}>()
defineEmits<{ salvar: [] }>()
const valores = defineModel<Valores>({ required: true })

const DESCRICOES: Record<string, string> = {
  Início: 'A primeira tela do site, com o título grande.',
  Serviços: 'O cabeçalho da lista de serviços.',
  Barbeiros: 'O cabeçalho da seção da equipe.',
  Agendamento: 'O texto acima do formulário de reserva.',
  Rodapé: 'A frase que aparece abaixo da logo no rodapé.',
  Identidade: 'Nome, documento e logotipo da barbearia.',
  Contato: 'Como o cliente fala com a barbearia.',
  Endereço: 'Onde a barbearia fica. Aparece no rodapé e no mapa.',
  Atendimento: 'Dias e horários em que a barbearia abre.',
  Exibição: 'Como o item aparece no site.',
}

const secoes = computed(() => {
  const lista: { id: string; titulo: string; descricao: string; campos: CampoFormulario[] }[] = []

  for (const campo of props.campos) {
    const titulo = campo.secao ?? 'Conteúdo'
    const ultima = lista.at(-1)
    if (ultima?.titulo === titulo) ultima.campos.push(campo)
    else lista.push({ id: `secao-${lista.length + 1}`, titulo, descricao: DESCRICOES[titulo] ?? '', campos: [campo] })
  }

  return lista
})

const numero = (i: number) => String(i + 1).padStart(2, '0')

// Alterações não salvas: compara com o que foi carregado (ou salvo por último).
const original = ref('')
const sujo = computed(() => !props.carregando && original.value !== '' && JSON.stringify(valores.value) !== original.value)
watch(() => props.carregando, (c) => { if (!c) original.value = JSON.stringify(valores.value) }, { immediate: true })
watch(() => props.salvando, (agora, antes) => {
  if (antes && !agora && !Object.keys(props.erros).length) original.value = JSON.stringify(valores.value)
})

// Seção que está na tela, para destacar no índice.
const atual = ref('')
let vigia: IntersectionObserver | undefined

function observar() {
  vigia?.disconnect()
  if (!import.meta.client || props.carregando) return
  vigia = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) if (e.isIntersecting) atual.value = e.target.id
    },
    { rootMargin: '-20% 0px -65% 0px' },
  )
  for (const s of secoes.value) {
    const el = document.getElementById(s.id)
    if (el) vigia.observe(el)
  }
}

watch(() => props.carregando, async () => { await nextTick(); observar() })
onMounted(observar)
onBeforeUnmount(() => vigia?.disconnect())

function ir(id: string) {
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduzir ? 'auto' : 'smooth', block: 'start' })
  atual.value = id
}
</script>

<template>
  <form class="folhas" novalidate @submit.prevent="$emit('salvar')">
    <header class="topo">
      <h1>{{ titulo }}</h1>
      <p v-if="subtitulo">{{ subtitulo }}</p>
    </header>

    <div class="layout">
      <nav v-if="!carregando" class="indice" aria-label="Seções desta página">
        <button v-for="(secao, i) in secoes" :key="secao.id" type="button" :class="{ atual: atual === secao.id }" :aria-current="atual === secao.id ? 'true' : undefined" @click="ir(secao.id)">
          <span class="n">{{ numero(i) }}</span>{{ secao.titulo }}
        </button>
      </nav>

      <div class="blocos">
        <div v-if="carregando" class="placeholder-glow" role="status" aria-label="Carregando">
          <div v-for="n in 3" :key="n" class="esqueleto" aria-hidden="true">
            <span class="placeholder" style="width: 3.5rem; height: 2.5rem" />
            <div>
              <span class="placeholder" style="width: 10rem; height: 1.2rem" />
              <span class="placeholder" style="width: 100%; height: 2.6rem; margin-top: 1.25rem" />
              <span class="placeholder" style="width: 100%; height: 2.6rem; margin-top: 1rem" />
            </div>
          </div>
        </div>

        <template v-else>
          <section v-for="(secao, i) in secoes" :id="secao.id" :key="secao.id" class="bloco" :aria-labelledby="`${secao.id}-t`">
            <div class="cabeca">
              <span class="num" aria-hidden="true">{{ numero(i) }}</span>
              <h2 :id="`${secao.id}-t`">{{ secao.titulo }}</h2>
              <p v-if="secao.descricao">{{ secao.descricao }}</p>
            </div>
            <div class="grade">
              <AdminCampo
                v-for="campo in secao.campos"
                :key="campo.nome"
                v-model="valores[campo.nome]"
                :class="`largura-${campo.largura ?? 'inteira'}`"
                :campo="campo"
                :erro="erros[campo.nome]"
                :imagem-atual="campo.atual ? (registro?.[campo.atual] as string | undefined) : undefined"
              />
            </div>
          </section>
        </template>
      </div>
    </div>

    <div class="barra" role="region" aria-label="Salvar">
      <p class="estado" :class="{ sujo }" aria-live="polite">{{ sujo ? 'Você tem alterações não salvas.' : 'Tudo salvo.' }}</p>
      <UiBotao class="painel-botao" :carregando="salvando" :desabilitado="carregando">
        <i class="bi bi-check2" aria-hidden="true" /> {{ textoSalvar ?? 'Salvar alterações' }}
      </UiBotao>
    </div>
  </form>
</template>

<style scoped>
.folhas {
  max-width: 1100px;
  margin: 0 auto;
}

.topo {
  margin-bottom: 40px;
}

.topo h1 {
  font: 800 clamp(28px, 4vw, 40px) / 1.1 var(--serif);
  color: var(--tinta);
}

.topo p {
  margin-top: 8px;
  color: var(--suave);
}

.layout {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 56px;
  align-items: start;
}

.indice {
  position: sticky;
  top: 24px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  border-left: 1px solid var(--linha);
}

.indice button {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-height: 40px;
  margin-left: -1px;
  padding: 6px 14px;
  border: 0;
  border-left: 2px solid transparent;
  background: none;
  color: var(--suave);
  font: 500 14px/1.2 var(--sans);
  text-align: left;
  cursor: pointer;
  transition:
    color 0.25s ease,
    border-color 0.25s ease,
    background-color 0.25s ease;
}

.indice button:hover {
  color: var(--tinta);
  background: rgba(242, 234, 216, 0.04);
}

.indice button.atual {
  border-left-color: var(--ouro);
  color: var(--ouro-hi);
}

.indice .n {
  font: 600 11px var(--sans);
  letter-spacing: 0.1em;
  opacity: 0.7;
}

.indice button:focus-visible {
  outline: 2px solid var(--ouro);
  outline-offset: -2px;
}

.bloco {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  padding: 0 0 48px;
  margin-bottom: 48px;
  border-bottom: 1px solid var(--linha);
  scroll-margin-top: 24px;
}

.bloco:last-child {
  border-bottom: 0;
}

.cabeca {
  display: grid;
  grid-template-columns: auto 1fr;
  column-gap: 16px;
  align-items: baseline;
}

.num {
  grid-row: span 2;
  font: 800 44px / 1 var(--serif);
  color: var(--ouro);
  opacity: 0.85;
}

.cabeca h2 {
  font: 700 22px / 1.2 var(--serif);
  color: var(--tinta);
}

.cabeca p {
  margin-top: 4px;
  font-size: 14px;
  color: var(--suave);
}

.grade {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  align-items: start;
  gap: 28px 24px;
}

.grade > * {
  grid-column: 1 / -1;
}

.esqueleto {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 16px;
  margin-bottom: 48px;
}

/* Campos "escritos direto na página": só uma linha embaixo, sem caixa. */
.blocos :deep(.rotulo) {
  font-size: 11px;
  letter-spacing: 0.16em;
  color: var(--ouro);
}

.blocos :deep(input:not([type='checkbox'], [type='file'])),
.blocos :deep(select),
.blocos :deep(textarea) {
  padding: 10px 0;
  border: 0;
  border-bottom: 1px solid var(--linha-forte);
  border-radius: 0;
  background: transparent;
  font-size: 17px;
  transition:
    border-color 0.25s ease,
    box-shadow 0.25s ease;
}

.blocos :deep(input.com-icone-sem),
.blocos :deep(.com-icone i + input) {
  padding-left: 28px;
}

.blocos :deep(.com-icone i) {
  left: 0;
}

.blocos :deep(input:not([type='checkbox'], [type='file']):focus),
.blocos :deep(select:focus),
.blocos :deep(textarea:focus) {
  border-bottom-color: var(--ouro);
  box-shadow: 0 1px 0 var(--ouro);
}

.blocos :deep(textarea) {
  min-height: 96px;
  line-height: 1.6;
}

.barra {
  position: sticky;
  bottom: 16px;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 8px;
  padding: 12px 16px;
  border: 1px solid var(--linha-forte);
  background: rgba(20, 20, 23, 0.92);
  backdrop-filter: blur(8px);
}

.estado {
  font-size: 13px;
  color: var(--suave);
  transition: color 0.25s ease;
}

.estado.sujo {
  color: var(--ouro-hi);
  font-weight: 600;
}

@media (min-width: 768px) {
  .grade > .largura-metade {
    grid-column: span 3;
  }

  .grade > .largura-terco {
    grid-column: span 2;
  }
}

@media (max-width: 899px) {
  .layout {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  .indice {
    position: static;
    flex-direction: row;
    gap: 0;
    overflow-x: auto;
    border-left: 0;
    border-bottom: 1px solid var(--linha);
  }

  .indice button {
    flex: none;
    margin: 0 0 -1px;
    border-left: 0;
    border-bottom: 2px solid transparent;
  }

  .indice button.atual {
    border-bottom-color: var(--ouro);
  }
}

@media (prefers-reduced-motion: reduce) {
  .indice button,
  .estado,
  .blocos :deep(input),
  .blocos :deep(select),
  .blocos :deep(textarea) {
    transition: none;
  }
}
</style>
