<script setup lang="ts">
import 'bootstrap-icons/font/bootstrap-icons.css'
import 'vue3-toastify/dist/index.css'
import '~/assets/css/admin.css'

useHead({ meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const rota = useRoute()
// useState: o menu continua recolhido ao trocar de tela.
const recolhido = useState('painel-recolhido', () => false)
const aberto = ref(false)
const tema = useTema()
const demo = useRuntimeConfig().public.demoAdmin

watch(() => rota.fullPath, () => (aberto.value = false))
</script>

<template>
  <div class="painel" :class="{ recolhido }" :data-tema="tema" @keydown.esc="aberto = false">
    <IconesSprite />
    <div v-if="aberto" class="fundo" aria-hidden="true" @click="aberto = false" />

    <header class="barra">
      <button type="button" :aria-expanded="aberto" aria-controls="menu-admin" aria-label="Abrir o menu" @click="aberto = true">
        <i class="bi bi-list" aria-hidden="true" />
      </button>
      <NuxtLink to="/" aria-label="Lâmina Real, ver o site"><span class="site"><LogoMarca pequeno sem-sub /></span></NuxtLink>
    </header>

    <AdminTemaAlternar v-model="tema" class="tema-canto" />

    <AdminMenu :recolhido="recolhido" :aberto="aberto" @recolher="recolhido = !recolhido" @fechar="aberto = false" />

    <main class="conteudo">
      <p v-if="demo" class="demo">Demonstração: você pode criar, editar e excluir à vontade. Nada é salvo de verdade nem muda o site.</p>
      <slot />
    </main>
  </div>
</template>

<style scoped>
.painel {
  --largura-menu: max(220px, 16.666%);
}

.painel.recolhido {
  --largura-menu: 86px;
}

.tema-canto {
  position: fixed;
  top: 8px;
  right: 12px;
  z-index: 1039;
}

@media (min-width: 1200px) {
  .tema-canto {
    top: 16px;
    right: 24px;
    z-index: 1030;
  }
}

.fundo {
  position: fixed;
  inset: 0;
  z-index: 1050;
  background: rgba(0, 0, 0, 0.6);
}

.barra {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1038;
  display: grid;
  grid-template-columns: 36px 1fr 36px;
  align-items: center;
  justify-items: center;
  height: 52px;
  padding: 0 12px;
  border-bottom: 1px solid var(--linha);
  background: var(--menu-fundo);
}

.barra a {
  text-decoration: none;
  color: var(--tinta);
  --s: 0.6;
}

.barra button {
  width: 36px;
  height: 36px;
  border: 1px solid var(--linha-forte);
  border-radius: 6px;
  background: transparent;
  color: var(--tinta);
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  transition:
    background-color 0.3s ease,
    color 0.3s ease,
    border-color 0.3s ease;
}

.demo {
  margin: 0 0 18px;
  padding: 10px 18px;
  border: 1px solid var(--ouro, #c9a45c);
  border-radius: 8px;
  background: var(--ouro-suave);
  color: var(--ouro, #c9a45c);
  font-size: 13px;
  font-weight: 600;
}

.conteudo {
  min-width: 0;
  padding: 72px 16px 48px;
}

@media (min-width: 1200px) {
  .barra,
  .fundo {
    display: none;
  }

  .conteudo {
    margin-left: var(--largura-menu);
    transition: margin-left 0.35s cubic-bezier(0.4, 0, 0.2, 1);
    padding: 72px 32px 48px;
  }
}
</style>
