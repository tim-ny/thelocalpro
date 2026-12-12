<script setup lang="ts">
import type { LegalSection } from '../components/LegalPage.vue'

const sections: LegalSection[] = [
  { title: 'Information we collect', paragraphs: ['We collect account and verification data, customer profile and preferences, job and quote content, messages, scheduling and payment-related information, reviews and trust and safety information, usage and technical data, and PWA install / offline preferences where supported.'], items: ['Name, email, password hash, phone, location and optional profile fields', 'Customer registration terms and verification timestamps', 'Job photos and video, scope, budget and location when you choose to share them', 'Session, security and rate-limiting data and essential cookies', 'Public marketing content and support and dispute history'] },
  { title: 'Why we use it', items: ['Create and secure accounts and verify email and phone', 'Match verified pros and deliver quotes and scheduling and messaging', 'Provide payments and payouts and receipts and dispute resolution when those features are enabled', 'Send transactional notifications and requested updates', 'Improve reliability and security and product experience and respond to support', 'Meet legal and safety obligations'] },
  { title: 'Sharing', paragraphs: ['We don’t sell passwords or verification secrets. Relevant job and customer information can be shared with matched pros, payment and verification and communication and infrastructure providers, support and trust and safety staff, and legal authorities when required. Pros see only information needed for quoting and work and privacy settings. Sample and stock content isn’t personal customer data.'] },
  { title: 'Cookies and local storage', paragraphs: ['Essential session cookies keep you logged in securely and remember preferences. PWA caches store app shell and selected public data and chosen cached content for speed and offline shell; private dashboard and authentication and message data aren’t intended for shared offline caches. Non-essential analytics are only used after configuration and any required choice.'] },
  { title: 'Retention and security', paragraphs: ['We retain information as needed for service and legal and dispute and safety purposes and delete or anonymize it according to policy. Passwords are hashed. Sessions and verification tokens are securely sealed and hashed and time-limited. We use access controls and encrypted transport and least privilege; no system can promise absolute security.'] },
  { title: 'Your choices and rights', items: ['Access and correct your information', 'Request export and deletion and restriction and objection where applicable', 'Withdraw marketing consent', 'Manage notifications and profile and saved and cached data', 'Open a privacy request through Support'], },
  { title: 'Children', paragraphs: ['The service isn’t directed to children under 18. Parents and guardians shouldn’t create accounts for children without legal authority. Contact support if a child’s information was submitted.'] },
  { title: 'Changes and contact', paragraphs: ['We’ll update this notice as features and legal requirements change. Questions and requests can go through Contact. Final publication requires review for your actual entity, jurisdictions, providers and retention periods.'] },
]
</script>

<template>
  <LegalPage
    title="Privacy Policy"
    description="What TheLocalPro collects, why, sharing, cookies and local storage, retention, security and your choices."
    :sections="sections"
    note="Draft template for review—not legal advice. Confirm jurisdiction, provider and retention details before public launch."
  />
</template>
