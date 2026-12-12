import { describe, expect, it } from 'vitest'
import { unsplashUrl } from '../../app/utils/unsplash'

describe('unsplashUrl', () => {
  it('builds an Unsplash CDN URL for a photo id', () => {
    const url = new URL(unsplashUrl('abc123-def', 800, 600))

    expect(url.origin).toBe('https://images.unsplash.com')
    expect(url.pathname).toBe('/photo-abc123-def')
    expect(url.searchParams.get('w')).toBe('800')
    expect(url.searchParams.get('h')).toBe('600')
    expect(url.searchParams.get('fit')).toBe('crop')
    expect(url.searchParams.get('auto')).toBe('format')
    expect(url.searchParams.get('q')).toBe('80')
  })

  it('applies custom fit + crop options', () => {
    const url = new URL(unsplashUrl('x', 100, 100, { fit: 'fill', crop: 'faces' }))
    expect(url.searchParams.get('fit')).toBe('fill')
    expect(url.searchParams.get('crop')).toBe('faces')
  })
})
