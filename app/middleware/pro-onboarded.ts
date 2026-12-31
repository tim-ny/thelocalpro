export default defineNuxtRouteMiddleware(async (to) => {
  // Nuxt executes global middleware before page middleware, and our
  // `pro-auth.global` (imported in app.vue) sets `nuxtApp._proAuthChecked` /
  // `nuxtApp._proOnboardingComplete`. Trust that outcome when it's present so
  // we don't duplicate the profile fetch (or, worse, fail closed on a
  // transient error that the global middleware already handled gracefully).
  const nuxtApp = useNuxtApp() as any
  if (nuxtApp._proAuthChecked) {
    if (nuxtApp._proAuthFailed) return
    if (nuxtApp._proOnboardingComplete) return
    return navigateTo('/pro/onboarding')
  }

  const { loggedIn, user, fetch } = useUserSession()
  if (!loggedIn.value) await fetch().catch(() => {})
  if (!loggedIn.value) return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`)

  const role = (user.value as any)?.role
  const impersonating = Boolean((user.value as any)?.impersonatedBy)
  if (role === 'admin' && !impersonating) return navigateTo('/admin')
  if (role !== 'business') return navigateTo('/active-jobs')

  try {
    const profile = await $fetch<{ id: number; onboardingCompletedAt: string | null }>('/api/pro/profile')
    nuxtApp._proAuthChecked = true
    nuxtApp._proOnboardingComplete = !!profile?.onboardingCompletedAt
    if (nuxtApp._proOnboardingComplete) return
  } catch (error: unknown) {
    // `requireOnboardedBusinessSession` is the real gate on /pro routes. When
    // the profile fetch fails transiently (network hiccup, cold SSR), fail
    // open so a completed business doesn't get bounced to onboarding. The
    // global middleware applies the same rule.
    const status = (error as { statusCode?: number; response?: { status?: number } })?.statusCode
      ?? (error as { response?: { status?: number } })?.response?.status
    if (status === 401 || status === 403) return navigateTo('/login')
    nuxtApp._proAuthChecked = true
    nuxtApp._proOnboardingComplete = true
    nuxtApp._proProfileFetchFailed = true
    return
  }
  return navigateTo('/pro/onboarding')
})
