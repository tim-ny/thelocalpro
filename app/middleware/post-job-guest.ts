/**
 * `/post-job` is the guest entry point.
 * Signed-in customers post from the dashboard modal instead, so send them
 * there and open the modal with any saved draft intact.
 */
export default defineNuxtRouteMiddleware(() => {
  const { loggedIn, user } = useUserSession()
  if (!loggedIn.value) return

  const role = (user.value as any)?.role
  const impersonating = Boolean((user.value as any)?.impersonatedBy)
  if (role === 'admin' && !impersonating) return navigateTo('/admin')

  usePostJobModal().open()
  return navigateTo('/active-jobs', { replace: true })
})
