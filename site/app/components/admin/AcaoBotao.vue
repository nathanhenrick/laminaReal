<script setup lang="ts">
/** Botão só com ícone. No toque, segurar mostra o nome da ação sem executar. */
const props = defineProps<{ icone: string; rotulo: string; para?: string; perigo?: boolean; verde?: boolean }>()
const emit = defineEmits<{ acao: [] }>()

const dica = ref(false)
let pressao: ReturnType<typeof setTimeout> | undefined
let fechar: ReturnType<typeof setTimeout> | undefined
let segurou = false

function iniciar() {
  segurou = false
  clearTimeout(pressao)
  pressao = setTimeout(() => {
    segurou = true
    dica.value = true
    clearTimeout(fechar)
    fechar = setTimeout(() => (dica.value = false), 1800)
  }, 450)
}

const parar = () => clearTimeout(pressao)

async function clicar() {
  if (segurou) {
    segurou = false
    return
  }
  if (props.para) await navigateTo(props.para)
  else emit('acao')
}

onBeforeUnmount(() => {
  clearTimeout(pressao)
  clearTimeout(fechar)
})
</script>

<template>
  <span class="envolve">
    <button
      type="button"
      class="painel-botao botao"
      :class="{ 'painel-botao--perigo': perigo, 'painel-botao--verde': verde }"
      :aria-label="rotulo"
      :title="rotulo"
      @click="clicar"
      @pointerdown="iniciar"
      @pointerup="parar"
      @pointerleave="parar"
      @pointercancel="parar"
      @contextmenu.prevent
    >
      <i class="bi" :class="icone" aria-hidden="true" />
    </button>
    <span v-if="dica" class="dica" role="tooltip">{{ rotulo }}</span>
  </span>
</template>

<style scoped>
.envolve {
  position: relative;
  display: inline-flex;
}

.botao {
  min-width: 44px;
  min-height: 38px;
  padding: 4px 11px;
  font-size: 16px;
}

.dica {
  position: absolute;
  right: 0;
  bottom: calc(100% + 6px);
  z-index: 10;
  padding: 6px 10px;
  border-radius: 6px;
  background: var(--tinta);
  color: var(--fundo);
  font-size: 12px;
  line-height: 1;
  white-space: nowrap;
  pointer-events: none;
}
</style>
