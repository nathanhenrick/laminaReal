export default defineNuxtRouteMiddleware(async () => {
  const auth = useAuthStore()
  await auth.restaurar()

  if (!auth.logado) return navigateTo('/admin/login')
})
