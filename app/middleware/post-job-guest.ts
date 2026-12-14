/**
 * `/post-job` is the guest entry point.
 * Signed-in customers post from the dashboard modal instead, so send them
 * there and open the modal with any saved draft intact.
 */
export default defineNuxtRouteMiddleware(() => {
  const { loggedIn } = useUserSession()
  if (!loggedIn.value) return

  usePostJobModal().open()
  return navigateTo('/active-jobs', { replace: true })
})
