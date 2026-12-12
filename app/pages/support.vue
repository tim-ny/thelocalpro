<script setup lang="ts">
import { faqs, siteConfig } from '../data/landing'

useSeoMeta({ title: 'Support Center', description: 'Get help with customer and pro accounts, jobs, quotes, scheduling, payments, verification, reviews, disputes, safety, and messaging.' })

const supportTopics = [
  { title: 'Customer accounts', description: 'Registration, login, email and phone verification, profile, saved pros, notifications, and privacy.', icon: 'i-lucide-user' },
  { title: 'Posting jobs and quotes', description: 'Job scope, photos, budget, matching, proposals, comparisons, scheduling, and cancellations.', icon: 'i-lucide-file-text' },
  { title: 'Payments', description: 'Escrow, milestones, invoices, transaction fees, refunds, payouts, and failed payments.', icon: 'i-lucide-credit-card' },
  { title: 'Disputes and safety', description: 'Report fraud, inappropriate content, incomplete work, suspicious accounts, and request support.', icon: 'i-lucide-shield-alert' },
  { title: 'Service providers', description: 'Onboarding, verification, leads, calendar, CRM, teams, subscriptions, and pro support.', icon: 'i-lucide-hammer' },
  { title: 'Technical help', description: 'Sign-in problems, notifications, uploads, messaging, PWA install, accessibility, and account settings.', icon: 'i-lucide-circle-help' },
]

const supportFaqs = [
  ...faqs,
  { label: 'I didn’t receive my email verification link. What should I do?', content: 'Check spam and promotions, confirm the email address, request a new verification email, then use the newest link. Verification links expire for security.' },
  { label: 'I didn’t receive my phone verification code. What should I do?', content: 'Confirm your phone number and carrier, request a new code, and use the newest code. Codes expire quickly and attempts are rate-limited.' },
  { label: 'How do I install TheLocalPro on my phone or desktop?', content: 'Use your browser’s “Install app” / “Add to Home Screen” action when offered. TheLocalPro uses PWA assets and offline-ready shell caching; private account data is not cached for offline sharing.' },
]
</script>

<template>
  <UContainer class="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
    <UPageHeader title="Support Center" description="Find help, check FAQs, or contact our support team. Tell us what happened, what you expected, and what you’ve already tried." />

    <div class="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
      <UPageCard v-for="topic in supportTopics" :key="topic.title" :title="topic.title" :description="topic.description">
        <template #leading><UIcon :name="topic.icon" class="size-5 text-primary" /></template>
      </UPageCard>
    </div>

    <section class="mt-12" aria-labelledby="support-faq">
      <h2 id="support-faq" class="text-2xl font-semibold tracking-tight text-highlighted">Frequently asked questions</h2>
      <UAccordion :items="supportFaqs" type="single" collapsible class="mt-5" />
    </section>

    <UCard class="mt-10" variant="subtle">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="font-semibold text-highlighted">Still need help?</h2>
          <p class="mt-1 text-sm text-muted">Contact {{ siteConfig.supportEmail }} or open a support request. Include screenshots and relevant IDs when safe.</p>
        </div>
        <div class="flex gap-2">
          <UButton :to="`mailto:${siteConfig.supportEmail}`" label="Email support" icon="i-lucide-mail" />
          <UButton to="/contact" label="Contact form" color="neutral" variant="outline" />
        </div>
      </div>
    </UCard>
  </UContainer>
</template>
