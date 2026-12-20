<script setup lang="ts">
import { CAMPOS_EMPRESA } from '~/utils/admin-recursos'
import type { Valores } from '~/utils/formulario'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Lâmina Real | Dados da empresa' })

const { chamar } = useApiAdmin()
const aviso = useAviso()
const site = useSiteStore()
const valores = ref<Valores>(valoresIniciais(CAMPOS_EMPRESA))
const erros = ref<Record<string, string>>({})
const carregado = ref(false)
const salvando = ref(false)

onMounted(async () => {
  try {
    const data = await chamar<Valores>('/empresa')
    valores.value = valoresIniciais(CAMPOS_EMPRESA, data)
    carregado.value = true
  } catch (e) {
    aviso.erro(mensagemDeErro(e))
  }
})

async function salvar() {
  if (salvando.value) return
  salvando.value = true
  erros.value = {}
  try {
    await chamar('/empresa', montarEnvio(CAMPOS_EMPRESA, valores.value, true))
    // O site volta a buscar os dados na próxima visita.
    site.invalidar()
    aviso.sucesso('Dados da empresa salvos.')
  } catch (e) {
    erros.value = errosPorCampo(e)
    aviso.erro(mensagemDeErro(e))
  } finally {
    salvando.value = false
  }
}
</script>

<template>
  <AdminFormularioSecoes v-model="valores" titulo="Dados da empresa" subtitulo="Informações que aparecem no rodapé, no mapa e nos contatos do site." :campos="CAMPOS_EMPRESA" :erros="erros" :salvando="salvando" :carregando="!carregado" @salvar="salvar" />
</template>
