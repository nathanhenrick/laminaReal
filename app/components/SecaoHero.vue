<script setup lang="ts">
const site = useSiteStore()
const t = computed(() => site.textos)
const empresa = computed(() => site.empresa)
const resumo = computed(() => linhasDeHorario(empresa.value.horarios)[0] ?? '')
</script>

<template>
  <section class="hero" aria-labelledby="h1">
    <div class="hero-txt">
      <p class="eyebrow" data-aos="fade-up" data-aos-delay="200" data-aos-offset="0">{{ t.hero_eyebrow }}</p>
      <h1 id="h1" data-aos="fade-up" data-aos-delay="400" data-aos-duration="1200" data-aos-offset="0">
        {{ t.hero_titulo }}<em>{{ t.hero_destaque }}</em>
      </h1>
      <p class="lead" data-aos="fade-up" data-aos-delay="650" data-aos-offset="0">{{ t.hero_texto }}</p>
      <div data-aos="zoom-in" data-aos-delay="900" data-aos-offset="0"><UiBotao href="#agendar">Agendar horário</UiBotao></div>
      <p class="info" data-aos="fade-up" data-aos-delay="1100" data-aos-offset="0">
        <span class="info-end">{{ empresa.endereco }}, {{ empresa.numero }} — {{ empresa.bairro }}</span>
        <span class="info-sep" aria-hidden="true"> · </span>
        <span class="info-hor">{{ resumo }}</span>
      </p>
    </div>
    <div class="hero-art" aria-hidden="true">
      <svg class="fallback" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid meet" focusable="false">
        <defs><radialGradient id="luz" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#c8793a" stop-opacity=".45" /><stop offset="1" stop-color="#c8793a" stop-opacity="0" /></radialGradient></defs>
        <ellipse cx="150" cy="230" rx="140" ry="170" fill="url(#luz)" />
        <g fill="#1d1511" stroke="#c8793a" stroke-width="1.2">
          <rect x="95" y="60" width="110" height="140" rx="14" /><rect x="115" y="28" width="70" height="30" rx="8" />
          <rect x="85" y="200" width="130" height="34" rx="10" /><rect x="62" y="170" width="20" height="10" /><rect x="218" y="170" width="20" height="10" />
        </g>
        <g fill="#b9b6b0" stroke="#f2ead8" stroke-width=".8" opacity=".85">
          <rect x="140" y="234" width="20" height="60" /><ellipse cx="150" cy="300" rx="64" ry="12" /><rect x="68" y="176" width="3" height="40" /><rect x="229" y="176" width="3" height="40" />
        </g>
      </svg>
    </div>
  </section>
</template>
