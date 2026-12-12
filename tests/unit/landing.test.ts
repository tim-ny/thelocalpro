import { describe, expect, it } from 'vitest'
import {
  categories,
  customerFeatures,
  faqs,
  footerColumns,
  heroContent,
  pricingPlans,
  proFeatures,
  trustSafety,
} from '../../app/data/landing'

describe('landing content', () => {
  it('has unique category slugs with realistic image + icon data', () => {
    const slugs = categories.map(c => c.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(categories.length).toBeGreaterThanOrEqual(8)

    for (const category of categories) {
      expect(category.name).toBeTruthy()
      expect(category.description).toBeTruthy()
      expect(category.icon).toMatch(/^i-lucide-/)
      expect(category.image).toMatch(/^https:\/\/images\.unsplash\.com\/photo-/)
      expect(category.imageAlt).toBeTruthy()
    }
  })

  it('hero has a headline, subheadline, and working CTAs', () => {
    expect(heroContent.headline).toContain('verified local pro')
    expect(heroContent.subheadline.length).toBeGreaterThan(20)
    expect(heroContent.primaryCta.to).toBeTruthy()
    expect(heroContent.secondaryCta.to).toBeTruthy()
    expect(heroContent.image).toMatch(/^(https:\/\/images\.unsplash\.com\/photo-|\/images\/)/)
    expect(heroContent.imageAlt).toBeTruthy()
  })

  it('features map to concrete product behavior', () => {
    for (const feature of [...customerFeatures, ...proFeatures, ...trustSafety]) {
      expect(feature.title).toBeTruthy()
      expect(feature.description.length).toBeGreaterThan(10)
      expect(feature.icon).toMatch(/^i-lucide-/)
    }
  })

  it('pricing tiers are complete and ordered', () => {
    expect(pricingPlans.map(p => p.name)).toEqual(['Basic', 'Pro', 'Premium'])
    expect(pricingPlans.filter(p => p.popular)).toHaveLength(1)

    for (const plan of pricingPlans) {
      expect(plan.price).toBeTruthy()
      expect(plan.features.length).toBeGreaterThan(0)
      expect(plan.cta.label).toBeTruthy()
      expect(plan.cta.to).toBeTruthy()
    }
  })

  it('FAQ entries have a question + answer', () => {
    expect(faqs.length).toBeGreaterThanOrEqual(5)
    for (const faq of faqs) {
      expect(faq.label.endsWith('?')).toBe(true)
      expect(faq.content.length).toBeGreaterThan(10)
    }
  })

  it('footer columns contain only well-formed links', () => {
    expect(footerColumns.length).toBeGreaterThan(0)
    for (const column of footerColumns) {
      expect(column.title).toBeTruthy()
      expect(column.links.length).toBeGreaterThan(0)
      for (const link of column.links) {
        expect(link.label).toBeTruthy()
        expect(link.to.startsWith('/')).toBe(true)
      }
    }
  })
})
