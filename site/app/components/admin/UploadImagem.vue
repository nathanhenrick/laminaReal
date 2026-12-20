<script setup lang="ts">
const props = defineProps<{ id: string; atual?: string; obrigatorio?: boolean; descritoPor?: string }>()
const arquivo = defineModel<File | null>({ default: null })

const LIMITE = 2 * 1024 * 1024
const TIPOS = ['image/jpeg', 'image/png', 'image/webp']
const aviso = ref('')
const previa = ref('')
const arrastando = ref(false)

function definir(escolhido: File | null | undefined) {
  aviso.value = ''
  if (!escolhido) return

  if (!TIPOS.includes(escolhido.type)) {
    aviso.value = 'Use uma imagem JPG, PNG ou WebP.'
  } else if (escolhido.size > LIMITE) {
    aviso.value = 'A imagem tem mais de 2 MB. Escolha uma menor.'
  } else {
    arquivo.value = escolhido
  }
}

const escolher = (evento: Event) => definir((evento.target as HTMLInputElement).files?.[0])

function soltar(evento: DragEvent) {
  arrastando.value = false
  definir(evento.dataTransfer?.files?.[0])
}

watch(arquivo, (novo) => {
  if (previa.value) URL.revokeObjectURL(previa.value)
  previa.value = novo ? URL.createObjectURL(novo) : ''
})
onBeforeUnmount(() => previa.value && URL.revokeObjectURL(previa.value))

const mostrar = computed(() => previa.value || props.atual)
</script>

<template>
  <div class="upload">
    <img v-if="mostrar" :src="mostrar" alt="Prévia da imagem">
    <div
      class="area"
      :class="{ arrastando }"
      @dragenter.prevent="arrastando = true"
      @dragover.prevent="arrastando = true"
      @dragleave.prevent="arrastando = false"
      @drop.prevent="soltar"
    >
      <input :id="id" type="file" :accept="TIPOS.join(',')" :required="obrigatorio && !arquivo" :aria-describedby="descritoPor" @change="escolher">
      <i class="bi bi-cloud-arrow-up" aria-hidden="true" />
      <span v-if="arquivo" class="nome">{{ arquivo.name }}</span>
      <span v-else><strong>Clique para escolher</strong> ou arraste o arquivo aqui</span>
    </div>
    <p v-if="aviso" class="aviso" role="alert">{{ aviso }}</p>
  </div>
</template>

<style scoped>
.upload {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

img {
  width: 240px;
  max-width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  object-position: center 22%;
  border-radius: 8px;
}

.area {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 144px;
  padding: 24px 16px;
  border: 1px dashed var(--linha-forte);
  border-radius: 6px;
  background: var(--superficie-2);
  color: var(--suave);
  font-size: 14px;
  text-align: center;
}

.area:hover,
.area:focus-within,
.area.arrastando {
  border-color: var(--ouro);
  background: var(--ouro-suave);
}

.area:focus-within {
  outline: 2px solid var(--ouro);
}

/* O campo de arquivo cobre a área toda (clique e teclado), só invisível. */
input {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
  cursor: pointer;
}

.area i {
  font-size: 36px;
  line-height: 1;
  color: var(--ouro);
}

.nome {
  max-width: 100%;
  overflow: hidden;
  color: var(--tinta);
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.aviso {
  font-size: 14px;
  color: var(--erro);
}
</style>
