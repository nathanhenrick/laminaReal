export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server && useRuntimeConfig().public.demoAdmin) return

  const auth = useAuthStore()
  await auth.restaurar()

  if (!auth.logado) return navigateTo('/admin/login')
})
