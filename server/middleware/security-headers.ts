export default defineEventHandler((event) => {
  setHeader(event, 'X-Content-Type-Options', 'nosniff')
  setHeader(event, 'X-Frame-Options', 'DENY')
  setHeader(event, 'Referrer-Policy', 'strict-origin-when-cross-origin')
  setHeader(event, 'Permissions-Policy', 'camera=(self), microphone=(), geolocation=(self), payment=()')
  setHeader(event, 'Cross-Origin-Opener-Policy', 'same-origin')

  if (event.path.startsWith('/api/auth/')) {
    setHeader(event, 'Cache-Control', 'no-store')
  }
})
