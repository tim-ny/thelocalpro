export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, user, fetch: fetchSession } = useUserSession()

  // On SSR refresh, session may not be hydrated yet.
  if (!loggedIn.value) {
    await fetchSession().catch(() => null)
  }

  if (!loggedIn.value) return navigateTo({ path: '/login', query: { redirectTo: to.fullPath } })
  if (user.value?.role !== 'business') return navigateTo('/active-jobs')

  // Allow onboarding page itself
  if (to.path.startsWith('/pro/onboarding')) return

  try {
    const requestFetch = useRequestFetch()
    const data = await requestFetch<{ profile?: { onboardingCompleted?: boolean } }>('/api/pro/profile')
    const completed = !!data?.profile?.onboardingCompleted
    if (!completed) return navigateTo('/pro/onboarding')
  } catch {
    return navigateTo('/pro/onboarding')
  }
})
