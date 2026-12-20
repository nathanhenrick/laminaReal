<script setup lang="ts">
defineProps<{ recolhido: boolean; aberto: boolean }>()
defineEmits<{ recolher: []; fechar: [] }>()

const auth = useAuthStore()
const rota = useRoute()

const GRUPOS = [
  { titulo: 'Visão geral', itens: [{ rotulo: 'Painel', para: '/admin', icone: 'bi-bar-chart-line' }] },
  { titulo: 'Atendimento', itens: [{ rotulo: 'Agendamentos', para: '/admin/agendamentos', icone: 'bi-calendar-check' }] },
  {
    titulo: 'Cardápio e equipe',
    itens: [
      { rotulo: 'Serviços e preços', para: '/admin/servicos', icone: 'bi-scissors' },
      { rotulo: 'Barbeiros', para: '/admin/barbeiros', icone: 'bi-people' },
    ],
  },
  { titulo: 'Conteúdo do site', itens: [{ rotulo: 'Textos do site', para: '/admin/textos', icone: 'bi-fonts' }] },
]

const ADMINISTRACAO = [{ rotulo: 'Empresa', para: '/admin/empresa', icone: 'bi-building' }]

const atual = (para: string) => (para === '/admin' ? rota.path === para : rota.path === para || rota.path.startsWith(`${para}/`))

async function sair() {
  await auth.sair()
  await navigateTo('/admin/login')
}
</script>

<template>
  <aside id="menu-admin" class="menu" :class="{ recolhido, aberto }">
    <div class="parte">
      <button type="button" class="alternar alternar--recolher" :aria-label="recolhido ? 'Expandir o menu' : 'Recolher o menu'" @click="$emit('recolher')">
        <i class="bi bi-list" aria-hidden="true" />
      </button>
      <button type="button" class="alternar alternar--fechar" aria-label="Fechar o menu" @click="$emit('fechar')">
        <i class="bi bi-x-lg" aria-hidden="true" />
      </button>

      <NuxtLink to="/" class="logo" title="Volta ao site" aria-label="Lâmina Real, ver o site">
        <span class="site"><LogoMarca pequeno sem-sub /></span>
      </NuxtLink>

      <nav aria-label="Menu do painel">
        <template v-for="grupo in GRUPOS" :key="grupo.titulo">
          <p class="secao">{{ grupo.titulo }}</p>
          <NuxtLink
            v-for="item in grupo.itens"
            :key="item.para"
            :to="item.para"
            class="item"
            :class="{ atual: atual(item.para) }"
            :title="item.rotulo"
            :aria-current="atual(item.para) ? 'page' : undefined"
          >
            <i class="bi" :class="item.icone" aria-hidden="true" />
            <span class="texto">{{ item.rotulo }}</span>
          </NuxtLink>
        </template>
      </nav>
    </div>

    <nav class="parte parte--fim" aria-label="Administração">
      <p class="secao">Administração</p>
      <NuxtLink
        v-for="item in ADMINISTRACAO"
        :key="item.para"
        :to="item.para"
        class="item"
        :class="{ atual: atual(item.para) }"
        :title="item.rotulo"
        :aria-current="atual(item.para) ? 'page' : undefined"
      >
        <i class="bi" :class="item.icone" aria-hidden="true" />
        <span class="texto">{{ item.rotulo }}</span>
      </NuxtLink>
      <button type="button" class="item" title="Sair" @click="sair">
        <i class="bi bi-box-arrow-right" aria-hidden="true" />
        <span class="texto">Sair</span>
      </button>
    </nav>
  </aside>
</template>

<style scoped>
.menu {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 1052;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 260px;
  padding: 20px 14px;
  overflow-y: auto;
  border-right: 1px solid rgba(201, 164, 92, 0.28);
  background: var(--menu-fundo);
  color: var(--tinta);
  transform: translateX(-100%);
  visibility: hidden;
  transition:
    transform 0.25s ease,
    visibility 0.25s,
    width 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

.menu.aberto {
  transform: none;
  visibility: visible;
}

.parte {
  display: flex;
  flex: none;
  flex-direction: column;
}

.parte--fim {
  gap: 2px;
  margin-top: 40px;
}

nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.alternar {
  padding: 4px;
  border: 1px solid var(--linha-forte);
  border-radius: 6px;
  background: transparent;
  color: var(--tinta);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  transition:
    background-color 0.3s ease,
    color 0.3s ease,
    border-color 0.3s ease;
}

.alternar--fechar {
  align-self: flex-end;
  width: 34px;
  height: 34px;
}

.alternar--recolher {
  display: none;
}

.logo {
  display: block;
  align-self: center;
  margin: 14px 0 6px;
  text-decoration: none;
  color: var(--tinta);
}

.secao {
  max-height: 3rem;
  overflow: hidden;
  white-space: nowrap;
  transition:
    max-height 0.35s ease,
    padding 0.35s ease,
    opacity 0.2s ease;
  padding: 14px 8px 4px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: var(--ouro);
  user-select: none;
}

.item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 40px;
  padding: 6px 12px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--suave);
  font: 500 14px/1.2 var(--sans);
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition:
    background 0.2s ease,
    padding 0.35s cubic-bezier(0.4, 0, 0.2, 1),
    gap 0.35s ease,
    font-size 0.35s ease;
}

.texto {
  max-width: 14rem;
  overflow: hidden;
  white-space: nowrap;
  transition:
    max-width 0.35s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.25s ease;
}

.item.atual {
  background: var(--ouro-suave);
  color: var(--ouro-hi);
  font-weight: 600;
}

@media (hover: hover) {
  .menu:not(.recolhido) .item:hover:not(.atual) {
    padding-left: 16px;
    background: rgba(242, 234, 216, 0.07);
    color: var(--tinta);
  }
}

@media (hover: hover) {
  .menu.recolhido .item:hover:not(.atual) {
    background: rgba(242, 234, 216, 0.07);
    color: var(--tinta);
  }
}

@media (prefers-reduced-motion: reduce) {
  .menu,
  .item,
  .texto,
  .secao,
  .menu :deep(.logo-txt),
  .menu :deep(.logo-marca) {
    transition: none;
  }
}

@media (min-width: 1200px) {
  .menu {
    z-index: 1040;
    width: var(--largura-menu);
    transform: none;
    visibility: visible;
  }

  .alternar--recolher {
    display: block;
    width: 100%;
    height: 32px;
  }

  .alternar--fechar {
    display: none;
  }

  .logo :deep(.logo-txt) {
    max-width: 12rem;
    overflow: hidden;
    transition:
      max-width 0.35s cubic-bezier(0.4, 0, 0.2, 1),
      opacity 0.25s ease;
  }

  .logo :deep(.logo-marca) {
    transition: gap 0.35s ease;
  }

  .recolhido .logo :deep(.logo-txt) {
    max-width: 0;
    opacity: 0;
  }

  .recolhido .logo :deep(.logo-marca) {
    gap: 0;
  }

  .recolhido .secao {
    max-height: 0;
    padding-block: 0;
    opacity: 0;
  }

  .recolhido .texto {
    max-width: 0;
    opacity: 0;
  }

  .recolhido .item {
    gap: 0;
    padding: 6px 19px;
    font-size: 20px;
  }

  .recolhido nav {
    margin-top: 8px;
  }
}
</style>
