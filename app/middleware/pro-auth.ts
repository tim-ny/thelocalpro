export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn, user } = useUserSession()
  if (!loggedIn.value) {
    return navigateTo({ path: '/login', query: { redirectTo: to.fullPath } })
  }
  if (user.value?.role !== 'business') {
    return navigateTo('/active-jobs')
  }
})
