export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, user } = useUserSession()
  if (!loggedIn.value) return navigateTo({ path: '/login', query: { redirectTo: to.fullPath } })
  if (user.value?.role !== 'business') return navigateTo('/active-jobs')

  // Allow onboarding page itself
  if (to.path.startsWith('/pro/onboarding')) return

  try {
    const { data } = await useAsyncData('pro-onboarding-check', () => $fetch('/api/pro/profile'))
    const completed = !!(data.value as any)?.profile?.onboardingCompleted
    if (!completed) return navigateTo('/pro/onboarding')
  } catch {
    return navigateTo('/pro/onboarding')
  }
})
