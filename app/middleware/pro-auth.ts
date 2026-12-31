export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, user, fetch } = useUserSession()

  // During SSR, nuxt-auth-utils populates loggedIn from the session cookie on
  // the first composable call — so a logged-in user never hits this fetch.
  // On the client, loggedIn is only true after an explicit fetch() (or a
  // login/signup action that sets it). We await it here so a hard refresh on
  // a protected route doesn't bounce an already-authenticated user to /login.
  // Direct await — no `import.meta.server` guard — so it runs in the Vitest
  // happy-dom setup too (nuxt's test env doesn't flip that flag reliably).
  if (!loggedIn.value) await fetch().catch(() => {})

  if (!loggedIn.value) return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`)

  const role = (user.value as any)?.role
  const impersonating = Boolean((user.value as any)?.impersonatedBy)
  if (role === 'admin' && !impersonating) return navigateTo('/admin')
  if (role !== 'business') return navigateTo('/active-jobs')
})
