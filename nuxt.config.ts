const apiBaseUrl = process.env.NUXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1'
// Na Vercel, sem a variável, vale o endereço publicado: ele vai no canonical, no sitemap e no Open Graph.
const siteUrl = process.env.NUXT_PUBLIC_SITE_URL || (process.env.VERCEL ? 'https://lamina-real.vercel.app' : 'http://localhost:3000')
const apiOrigin = new URL(apiBaseUrl).origin
// Na Vercel sem o endereço da API, o painel vira demonstração (app/utils/admin-demo.ts).
// Ao cadastrar NUXT_PUBLIC_API_BASE_URL lá e publicar de novo, volta o painel de verdade.
const demoAdmin = process.env.NUXT_PUBLIC_DEMO_ADMIN
  ? process.env.NUXT_PUBLIC_DEMO_ADMIN === 'true'
  : !!process.env.VERCEL && !process.env.NUXT_PUBLIC_API_BASE_URL

// Nuxt escreve o estado da página em um <script> inline, então script-src precisa de 'unsafe-inline'.
// Todo o resto fica preso ao próprio site (fontes, three.js e AOS vêm empacotados, sem CDN).
const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${apiOrigin}`,
  "font-src 'self' data:",
  "connect-src 'self'",
  'frame-src https://www.google.com',
  'upgrade-insecure-requests',
].join('; ')

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@pinia/nuxt', '@nuxt/fonts'],
  css: ['~/assets/css/main.css', '~/assets/css/site.css'],
  components: [{ path: '~/components', pathPrefix: true }],
  runtimeConfig: {
    // Privado: só o servidor lê. O navegador nunca recebe a URL da API nem o token.
    apiBaseUrl,
    public: { siteUrl, demoAdmin },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#0b0b0d' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg?v=2' },
        { rel: 'manifest', href: '/manifest.webmanifest' },
      ],
    },
    // Sem pageTransition/layoutTransition: a troca é feita só pela View Transition, para não somar dois efeitos.
    pageTransition: false,
    layoutTransition: false,
  },
  experimental: {
    // Troca de página com View Transitions (main.css). Sem efeito para quem pede menos movimento.
    viewTransition: true,
  },
  fonts: {
    processCSSVariables: true,
    defaults: { subsets: ['latin'], styles: ['normal'] },
    families: [
      { name: 'Inter', provider: 'google', weights: [400, 500, 600], global: true },
      { name: 'Playfair Display', provider: 'google', weights: [500, 700, 800], styles: ['normal', 'italic'], global: true },
      { name: 'Rye', provider: 'google', weights: [400], global: true },
    ],
  },
  nitro: { compressPublicAssets: true },
  routeRules: {
    '/img/**': { headers: { 'Cache-Control': 'public, max-age=2592000' } },
    '/**': {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        // Só vale em HTTPS; em http local o navegador ignora.
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
        'Content-Security-Policy': csp,
      },
    },
    '/admin/**': {
      ssr: false,
      headers: { 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' },
    },
  },
})
