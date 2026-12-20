<script setup lang="ts">
const site = useSiteStore()
const t = computed(() => site.textos)
const escolhido = useState<number | null>('servico-escolhido', () => null)

const nome = ref('')
const servicoId = ref<number | ''>('')
const dia = ref('')
const hora = ref('')
const whatsapp = ref('')
const consentimento = ref(false)
const enviando = ref(false)
const status = ref('')
const erro = ref(false)
const minimo = ref('')
const maximo = ref('')
const form = ref<HTMLFormElement>()

// A data depende do relógio do navegador, então só é definida depois de montar.
onMounted(() => {
  const hoje = new Date()
  const limite = new Date()
  limite.setDate(limite.getDate() + 60)
  minimo.value = dataIso(hoje)
  maximo.value = dataIso(limite)
})

watch(escolhido, (id) => {
  if (id) servicoId.value = id
})

const aoDigitarNome = () => (nome.value = limparNome(nome.value))
const aoDigitarWhatsapp = () => (whatsapp.value = mascaraWhatsapp(whatsapp.value))

async function enviar() {
  if (enviando.value) return
  if (!form.value?.checkValidity()) {
    form.value?.reportValidity()
    return
  }

  enviando.value = true
  erro.value = false
  status.value = 'Enviando…'

  try {
    await $fetch('/bff/publico/agendamentos', {
      method: 'POST',
      headers: { 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json' },
      body: {
        nome: nome.value.trim(),
        servico_id: servicoId.value,
        dia: dia.value,
        hora: hora.value,
        whatsapp: whatsapp.value,
        consentimento: true,
      },
    })
    status.value = 'Pedido enviado! Confirmamos o horário pelo WhatsApp em até uma hora, em horário de atendimento.'
    nome.value = ''
    servicoId.value = ''
    escolhido.value = null
    dia.value = ''
    hora.value = ''
    whatsapp.value = ''
    consentimento.value = false
  } catch (e) {
    erro.value = true
    const primeiro = Object.values(errosPorCampo(e))[0]
    status.value = primeiro ? `${mensagemDeErro(e)} ${primeiro}` : mensagemDeErro(e)
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <section id="agendar" class="sec book" aria-labelledby="agendar-t">
    <div class="sec-head" data-aos="fade-up" data-aos-duration="1100">
      <p class="eyebrow">{{ t.agendar_eyebrow }}</p>
      <h2 id="agendar-t">{{ t.agendar_titulo }}</h2>
      <p>{{ t.agendar_texto }}</p>
    </div>

    <form id="form" ref="form" data-aos="fade-up" data-aos-duration="1100" novalidate @submit.prevent="enviar">
      <div class="field">
        <label for="nome">Nome</label>
        <input
          id="nome"
          v-model="nome"
          name="nome"
          type="text"
          autocomplete="name"
          placeholder="Seu nome completo"
          minlength="3"
          maxlength="80"
          pattern="[A-Za-zÀ-ÿ' ]{3,80}"
          title="Use apenas letras e espaços, com pelo menos 3 letras"
          required
          @input="aoDigitarNome"
        >
      </div>

      <div class="field">
        <label for="servico">Serviço</label>
        <select id="servico" v-model="servicoId" name="servico" required>
          <option value="" disabled>Escolha um serviço</option>
          <option v-for="s in site.servicos" :key="s.id" :value="s.id">{{ s.nome }}</option>
        </select>
      </div>

      <div class="row">
        <div class="field">
          <label for="dia">Dia</label>
          <input id="dia" v-model="dia" name="dia" type="date" :min="minimo || undefined" :max="maximo || undefined" required>
        </div>
        <div class="field">
          <label for="hora">Horário</label>
          <select id="hora" v-model="hora" name="hora" required>
            <option value="" disabled>Escolha</option>
            <option v-for="h in HORARIOS" :key="h" :value="h">{{ h }}</option>
          </select>
        </div>
      </div>

      <div class="field">
        <label for="zap">WhatsApp</label>
        <input
          id="zap"
          v-model="whatsapp"
          name="zap"
          type="tel"
          inputmode="numeric"
          autocomplete="tel-national"
          placeholder="(44) 99999-0000"
          maxlength="15"
          pattern="\(\d{2}\) 9\d{4}-\d{4}"
          title="Digite DDD e número com 9 dígitos, ex.: (44) 99999-0000"
          required
          @input="aoDigitarWhatsapp"
        >
      </div>

      <label class="check" for="lgpd">
        <input id="lgpd" v-model="consentimento" type="checkbox" required>
        <span>Concordo com a <NuxtLink to="/privacidade" target="_blank" rel="noopener">Política de Privacidade</NuxtLink> e com o uso do meu contato para confirmar o horário.</span>
      </label>

      <UiBotao id="enviar" :carregando="enviando">Enviar pedido</UiBotao>
      <p id="status" class="status" :class="{ erro }" role="status" aria-live="polite">{{ status }}</p>
    </form>
  </section>
</template>

<style scoped>
.status.erro {
  color: #ff8a8f;
}
</style>
