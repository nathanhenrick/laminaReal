<script setup lang="ts">
import { iniciarFerramentas } from '~/utils/ferramentas-3d'

const site = useSiteStore()
const t = computed(() => site.textos)
const escolhido = useState<number | null>('servico-escolhido', () => null)
const pronto = computed(() => site.carregado)

let parar: (() => void) | undefined
let versao = 0

async function montar3d() {
  const minha = ++versao
  parar?.()
  parar = undefined
  if (!import.meta.client || !pronto.value) return
  await nextTick()
  const fim = await iniciarFerramentas()
  // Se a lista mudou enquanto o three.js carregava, descarta este resultado.
  if (minha !== versao) fim()
  else parar = fim
}

onMounted(montar3d)
watch(() => site.servicos, montar3d)
watch(pronto, montar3d)
onBeforeUnmount(() => {
  versao++
  parar?.()
})

const icone = (nome: string) => (nome === 'combo' ? 'combo' : `i-${nome}`)
</script>

<template>
  <section id="cardapio" class="sec" aria-labelledby="cardapio-t">
    <div class="sec-head" data-aos="fade-up" data-aos-duration="1100">
      <p class="eyebrow">{{ t.servicos_eyebrow }}</p>
      <h2 id="cardapio-t">{{ t.servicos_titulo }}</h2>
      <p>{{ t.servicos_texto }}</p>
    </div>

    <ul v-if="!pronto" class="menu" role="status" aria-label="Carregando serviços">
      <li v-for="n in 6" :key="n">
        <div class="item placeholder-glow" aria-hidden="true">
          <span class="ico"><span class="placeholder" style="width: 100%; height: 100%; border-radius: 50%" /></span>
          <div>
            <h3><span class="placeholder col-7" style="width: 9rem" /></h3>
            <p class="d"><span class="placeholder" style="width: 14rem; max-width: 100%" /></p>
          </div>
          <p class="m"><span class="placeholder" style="width: 3.5rem" /></p>
        </div>
      </li>
    </ul>

    <ul v-else class="menu">
      <li
        v-for="(servico, i) in site.servicos"
        :key="servico.id"
        data-aos="fade-up"
        data-aos-duration="1000"
        :data-aos-delay="Math.floor(i / 2) * 150"
      >
        <a class="item" href="#agendar" @click="escolhido = servico.id">
          <span class="ico" :data-tool="servico.icone ?? 'tesoura'">
            <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
              <template v-if="servico.icone === 'combo'">
                <use href="#i-tesoura" x="0" y="14" width="40" height="40" /><use href="#i-pincel" x="28" y="4" width="36" height="36" />
              </template>
              <use v-else :href="`#${icone(servico.icone ?? 'tesoura')}`" />
            </svg>
            <canvas width="240" height="240" aria-hidden="true" />
          </span>
          <div>
            <h3>{{ servico.nome }}</h3>
            <p class="d">{{ servico.descricao }}</p>
          </div>
          <p class="m"><b>{{ reais(servico.preco) }}</b>{{ servico.duracao_min }} min</p>
        </a>
      </li>
    </ul>
  </section>
</template>
