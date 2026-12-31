export default defineNuxtRouteMiddleware(async () => {
  const { loggedIn, user, fetch } = useUserSession()
  if (import.meta.server && !loggedIn.value) await fetch().catch(() => {})
  if (!loggedIn.value) return navigateTo('/login?redirect=/admin')
  const role = String((user.value as any)?.role || '')
  if (role !== 'admin') return navigateTo('/active-jobs')
})
