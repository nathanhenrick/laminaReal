<script setup lang="ts">
const props = defineProps<{ error: { statusCode?: number } }>()
const site = useSiteStore()

const codigo = computed(() => props.error?.statusCode ?? 500)
const naoAchou = computed(() => codigo.value === 404)

const TEXTOS = {
  404: {
    aba: 'Página não encontrada',
    titulo: 'Esse corte não existe.',
    texto: 'A página que você abriu não está aqui. Volte ao início ou chame a gente no WhatsApp.',
    mensagem: 'Oi! Vim pelo site da Lâmina Real. Quero agendar um horário.',
  },
  geral: {
    aba: 'Algo deu errado',
    titulo: 'A navalha escorregou.',
    texto: 'Não deu para abrir essa página. Tente de novo em instantes.',
    mensagem: 'Oi! Vim pelo site da Lâmina Real e tive um problema.',
  },
}

const textos = computed(() => (naoAchou.value ? TEXTOS[404] : TEXTOS.geral))
const whatsappLink = computed(
  () => `https://wa.me/55${apenasDigitos(site.empresa.whatsapp ?? '')}?text=${encodeURIComponent(textos.value.mensagem)}`,
)

useHead({ title: () => `Lâmina Real | ${textos.value.aba}`, meta: [{ name: 'robots', content: 'noindex' }] })

onMounted(() => site.carregar())
</script>

<template>
  <main class="site erro">
    <div class="miolo">
      <p class="codigo" :aria-label="`Erro ${codigo}`">{{ codigo }}</p>
      <h1>{{ textos.titulo }}</h1>
      <p class="texto">{{ textos.texto }}</p>
      <div class="botoes">
        <UiBotao type="button" @click="clearError({ redirect: '/' })">Voltar ao início</UiBotao>
        <UiBotao :href="whatsappLink" variante="contorno" externo>Chamar no WhatsApp</UiBotao>
      </div>
    </div>
  </main>
</template>

<style scoped>
.erro {
  display: grid;
  place-items: center;
  min-height: 100svh;
  padding: 2rem var(--pad);
  background: var(--bg);
  color: var(--ink);
  text-align: center;
}

.miolo {
  display: grid;
  justify-items: center;
  gap: 1rem;
  max-width: 36rem;
}

.codigo {
  font: 800 clamp(5rem, 20vw, 11rem) / 1 var(--serif);
  color: var(--accent);
  animation: surgir 0.6s ease both;
}

h1 {
  font: 700 clamp(1.8rem, 4vw, 2.8rem) / 1.1 var(--serif);
  text-wrap: balance;
}

.texto {
  color: var(--muted);
  text-wrap: balance;
}

.botoes {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 1rem;
}

@media (max-width: 600px) {
  .botoes {
    width: 100%;
    flex-direction: column;
  }
}

@keyframes surgir {
  from {
    opacity: 0;
    translate: 0 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .codigo {
    animation: none;
  }
}
</style>
