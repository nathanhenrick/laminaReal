<script setup lang="ts">
import { RECURSOS } from '~/utils/admin-recursos'
import type { Valores } from '~/utils/formulario'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
  key: (rota) => rota.path,
  validate: (rota) => Object.hasOwn(RECURSOS, String(rota.params.recurso)) && /^(novo|\d+)$/.test(String(rota.params.id)),
})

const rota = useRoute()
const slug = String(rota.params.recurso)
const id = String(rota.params.id)
const criando = id === 'novo'
const recurso = RECURSOS[slug]!
const titulo = `${criando ? `Nov${recurso.genero}` : 'Editar'} ${recurso.singular}`
const { chamar } = useApiAdmin()
const aviso = useAviso()
const site = useSiteStore()

useHead({ title: `Lâmina Real | ${titulo}` })

const valores = ref<Valores>(valoresIniciais(recurso.campos))
const registro = ref<Valores>()
const erros = ref<Record<string, string>>({})
const carregado = ref(false)
const salvando = ref(false)

onMounted(async () => {
  try {
    if (!criando) {
      registro.value = await chamar<Valores>(`/${slug}/${id}`)
      valores.value = valoresIniciais(recurso.campos, registro.value)
    }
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
    await chamar(criando ? `/${slug}` : `/${slug}/${id}`, montarEnvio(recurso.campos, valores.value, !criando))
    site.invalidar()
    aviso.sucesso('Salvo.')
    await navigateTo(`/admin/${slug}`)
  } catch (e) {
    erros.value = errosPorCampo(e)
    aviso.erro(mensagemDeErro(e))
  } finally {
    salvando.value = false
  }
}
</script>

<template>
  <AdminFormulario
    v-model="valores"
    :titulo="titulo"
    :campos="recurso.campos"
    :erros="erros"
    :salvando="salvando"
    :carregando="!carregado"
    :criando="criando"
    :registro="registro"
    :voltar="`/admin/${slug}`"
    :texto-salvar="criando ? `Salvar ${recurso.singular}` : undefined"
    @salvar="salvar"
  />
</template>
