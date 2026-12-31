<script setup lang="ts">
import { CAMPOS_TEXTOS } from '~/utils/admin-recursos'
import { TEXTOS_PADRAO } from '~/data/padrao'
import type { Valores } from '~/utils/formulario'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Lâmina Real | Textos do site' })

const { chamar } = useApiAdmin()
const aviso = useAviso()
const site = useSiteStore()
const valores = ref<Valores>(valoresIniciais(CAMPOS_TEXTOS))
const erros = ref<Record<string, string>>({})
const carregado = ref(false)
const salvando = ref(false)

onMounted(async () => {
  try {
    const data = await chamar<Valores>('/textos')
    valores.value = valoresIniciais(CAMPOS_TEXTOS, { ...TEXTOS_PADRAO, ...(Array.isArray(data) ? {} : data) })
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
    // A API espera { textos: { chave: valor } }.
    await chamar('/textos', { method: 'PUT', body: { textos: montarEnvio(CAMPOS_TEXTOS, valores.value, true).body } })
    // O site volta a buscar os dados na próxima visita.
    site.invalidar()
    aviso.sucesso('Textos salvos.')
  } catch (e) {
    erros.value = errosPorCampo(e)
    aviso.erro(mensagemDeErro(e))
  } finally {
    salvando.value = false
  }
}
</script>

<template>
  <AdminFormularioSecoes v-model="valores" titulo="Textos do site" subtitulo="Os textos que aparecem no site, seção por seção." :campos="CAMPOS_TEXTOS" :erros="erros" :salvando="salvando" :carregando="!carregado" @salvar="salvar" />
</template>
