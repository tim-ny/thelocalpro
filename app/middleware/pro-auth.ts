export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, user, fetch: fetchSession } = useUserSession()

  // On SSR refresh, session may not be hydrated yet.
  if (!loggedIn.value) {
    await fetchSession().catch(() => null)
  }

  if (!loggedIn.value) {
    return navigateTo({ path: '/login', query: { redirectTo: to.fullPath } })
  }
  if (user.value?.role !== 'business') {
    return navigateTo('/active-jobs')
  }
})
