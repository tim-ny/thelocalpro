/**
 * Build an Unsplash CDN URL for a verified photo ID.
 * `id` is the photo UUID portion after `photo-` in Unsplash URLs.
 */
export function unsplashUrl(
  id: string,
  width = 1200,
  height = 900,
  options: { fit?: 'crop' | 'fill' | 'fit'; crop?: string } = {},
): string {
  const params = new URLSearchParams({
    w: String(width),
    h: String(height),
    fit: options.fit ?? 'crop',
    crop: options.crop ?? 'entropy',
    auto: 'format',
    q: '80',
  })

  return `https://images.unsplash.com/photo-${id}?${params.toString()}`
}
