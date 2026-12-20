<script setup lang="ts">
import { iniciarCena } from '~/utils/cena-cadeira'

// Só desenha a cena 3D. O canvas é criado pelo próprio script (fora do controle do Vue).
let parar: (() => void) | undefined
let desmontado = false

onMounted(async () => {
  const fim = await iniciarCena()
  if (desmontado) fim()
  else parar = fim
})

onBeforeUnmount(() => {
  desmontado = true
  parar?.()
})
</script>

<template>
  <span hidden />
</template>
