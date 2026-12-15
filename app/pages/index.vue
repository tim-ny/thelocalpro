<script setup lang="ts">
import { heroContent, siteConfig } from '../data/landing'
import { unsplashUrl } from '../utils/unsplash'

const runtimeConfig = useRuntimeConfig()
const origin = String(runtimeConfig.public.siteUrl || 'http://localhost:3000').replace(/\/$/, '')
const canonical = `${origin}/`
const ogImage = unsplashUrl('1787094497609-5efe6029b950', 1200, 630)

const pageTitle = 'Find Verified Local Pros & Get Clear Quotes'
const pageDescription =
  'Post a job with photos and a budget. Get clear quotes from licensed, insured, background-checked local pros. Compare side-by-side, book, and pay securely with escrow on TheLocalPro.'

useSeoMeta({
  title: pageTitle,
  description: pageDescription,
  robots: 'index, follow',
  ogTitle: `${pageTitle} · ${siteConfig.name}`,
  ogDescription: pageDescription,
  ogType: 'website',
  ogSiteName: siteConfig.name,
  ogUrl: canonical,
  ogImage,
  ogImageAlt: heroContent.imageAlt,
  twitterCard: 'summary_large_image',
  twitterTitle: `${pageTitle} · ${siteConfig.name}`,
  twitterDescription: pageDescription,
  twitterImage: ogImage,
})

useHead({
  link: [{ rel: 'canonical', href: canonical }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: siteConfig.name,
          url: canonical,
          description: siteConfig.description,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: siteConfig.name,
          url: canonical,
          description: pageDescription,
        },
      ]),
    },
  ],
})
</script>

<template>
  <div>
    <LandingHero />
    <LandingFeaturesSection />
    <LandingHowItWorksSection />
    <LandingCategoriesSection />
    <LandingTrustSafetySection />
    <LandingTestimonialsSection />
    <LandingCtaSection />
  </div>
</template>
