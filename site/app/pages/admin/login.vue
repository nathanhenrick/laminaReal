<script setup lang="ts">
// Mesmo desenho do login da Pirituba: imagem de um lado, formulário do outro.
definePageMeta({ layout: false })
useHead({ title: 'Lâmina Real | Entrar', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const auth = useAuthStore()
const email = ref('')
const senha = ref('')
const erro = ref('')
const enviado = ref(false)
const entrando = ref(false)
const mostrarSenha = ref(false)

onMounted(async () => {
  await auth.restaurar()
  if (auth.logado) await navigateTo('/admin')
})

async function entrar() {
  if (entrando.value) return

  enviado.value = true
  erro.value = ''
  if (!email.value.trim() || !senha.value) return

  entrando.value = true
  try {
    await auth.entrar(email.value.trim(), senha.value)
    await navigateTo('/admin')
  } catch (e) {
    const status = (e as { statusCode?: number }).statusCode
    erro.value = status === 429 ? 'Muitas tentativas. Espere um minuto.' : mensagemDeErro(e)
  } finally {
    entrando.value = false
  }
}
</script>

<template>
  <div class="entrada">
    <IconesSprite />
    <aside class="visual" aria-hidden="true">
      <img src="/img/parzival-dumble.jpg" alt="" width="800" height="1000">
      <div class="veu">
        <span class="selo">SISTEMA DE GESTÃO</span>
        <p class="marca">Lâmina Real</p>
        <p class="descricao">Acesso exclusivo para administradores<br>do site da Lâmina Real.</p>
      </div>
    </aside>

    <main class="lado">
      <div class="miolo">
        <div class="topo-form">
          <NuxtLink to="/" class="logo" aria-label="Lâmina Real, ir para a página inicial"><span class="site"><LogoMarca /></span></NuxtLink>
          <h1>Bem-vindo de volta</h1>
          <p>Entre com suas credenciais para acessar o painel de administração.</p>
        </div>

        <form novalidate @submit.prevent="entrar">
          <div class="grupo" :class="{ invalido: enviado && !email.trim() }">
            <label for="email">E-mail</label>
            <div class="caixa">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 6-10 7L2 6" /></svg>
              <input
                id="email"
                v-model="email"
                type="email"
                placeholder="seu@email.com"
                autocomplete="username"
                :aria-invalid="enviado && !email.trim()"
                :aria-describedby="enviado && !email.trim() ? 'erro-email' : undefined"
                @input="erro = ''"
              >
            </div>
            <span v-if="enviado && !email.trim()" id="erro-email" class="aviso" role="alert">Preencha o e-mail.</span>
          </div>

          <div class="grupo" :class="{ invalido: enviado && !senha }">
            <label for="senha">Senha</label>
            <div class="caixa">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
              <input
                id="senha"
                v-model="senha"
                :type="mostrarSenha ? 'text' : 'password'"
                placeholder="••••••••"
                autocomplete="current-password"
                :aria-invalid="enviado && !senha"
                :aria-describedby="enviado && !senha ? 'erro-senha' : undefined"
                @input="erro = ''"
              >
              <button type="button" class="olho" :aria-label="mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'" @click="mostrarSenha = !mostrarSenha">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /><path v-if="mostrarSenha" d="M3 3l18 18" />
                </svg>
              </button>
            </div>
            <span v-if="enviado && !senha" id="erro-senha" class="aviso" role="alert">Preencha a senha.</span>
          </div>

          <p v-if="erro" class="alerta" role="alert">{{ erro }}</p>

          <UiBotao class="enviar" :carregando="entrando">Entrar</UiBotao>

          <p class="voltar">Voltar para a <NuxtLink to="/">Página inicial</NuxtLink></p>
        </form>
      </div>
    </main>
  </div>
</template>

<style scoped>
.entrada {
  --ouro: #c9a45c;
  --suave: #b4ac9c;
  --linha-forte: rgba(242, 234, 216, 0.32);
  display: grid;
  grid-template-columns: 1fr;
  min-height: 100vh;
  min-height: 100svh;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--sans);
  color-scheme: dark;
}

.visual {
  display: none;
  position: relative;
  overflow: hidden;
  background: #070708;
}

.visual img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 22%;
  opacity: 0.5;
}

.veu {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-end;
  gap: 8px;
  padding: 40px;
  background: linear-gradient(to top, rgba(7, 7, 8, 0.92), rgba(7, 7, 8, 0.2) 60%, transparent);
}

.selo {
  padding: 5px 14px;
  border: 1px solid rgba(201, 164, 92, 0.6);
  border-radius: 999px;
  color: var(--ouro);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.marca {
  font: 700 28px/1.2 var(--serif);
}

.descricao {
  font-size: 14px;
  color: var(--suave);
}

.lado {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.miolo {
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  max-width: 400px;
}

.topo-form {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
}

.logo {
  display: block;
  margin-bottom: 10px;
  border-radius: 8px;
  text-decoration: none;
  color: var(--ink);
}

h1 {
  font: 700 30px/1.2 var(--serif);
}

.topo-form p {
  font-size: 14px;
  color: var(--suave);
}

form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.grupo {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

label {
  font-size: 14px;
  font-weight: 500;
  color: var(--suave);
}

.caixa {
  display: flex;
  align-items: center;
  border: 1.5px solid var(--linha-forte);
  border-radius: 8px;
  background: #141417;
  transition: border-color 0.2s ease;
}

.caixa:has(input:focus) {
  border-color: var(--ouro);
  outline: 2px solid var(--ouro);
}

.caixa > svg {
  flex: none;
  margin: 0 10px 0 13px;
  color: var(--ouro);
}

input {
  flex: 1;
  min-width: 0;
  min-height: 44px;
  padding: 8px 8px 8px 0;
  border: 0;
  background: transparent;
  color: var(--ink);
  font-size: 16px;
}

input:focus-visible {
  outline: none;
}

.olho {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--suave);
  cursor: pointer;
  transition: color 0.3s ease;
}

.olho:hover {
  color: var(--ink);
}

.olho:focus-visible {
  outline-offset: -4px;
}

.grupo.invalido .caixa {
  border-color: #ff8a8f;
}

.aviso {
  font-size: 12px;
  color: #ff8a8f;
}

.alerta {
  padding: 10px 14px;
  border: 1px solid rgba(255, 138, 143, 0.45);
  border-radius: 8px;
  background: rgba(179, 32, 42, 0.14);
  font-size: 14px;
  color: #ff8a8f;
}

.enviar {
  min-height: 44px;
  border: 0;
  border-radius: 8px;
  background: var(--ouro);
  color: #0b0b0d;
  font: 700 14px/1 var(--sans);
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.enviar:disabled {
  cursor: progress;
}

.voltar {
  font-size: 14px;
  text-align: right;
  color: var(--suave);
}

.voltar a {
  color: var(--ink);
  font-weight: 700;
}

@media (hover: hover) {
  .olho:hover {
    color: var(--ouro);
  }

  .enviar:hover:not(:disabled) {
    background: #ddb96f;
  }
}

@media (min-width: 900px) {
  .entrada {
    grid-template-columns: 1fr 1fr;
  }

  .visual {
    display: block;
  }
}
</style>
