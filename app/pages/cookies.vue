<script setup lang="ts">
import type { LegalSection } from '../components/LegalPage.vue'

const sections: LegalSection[] = [
  { title: 'Essential session and security cookies', paragraphs: ['We use secure `httpOnly`, `sameSite` session cookies and related security state to keep customers logged in and protect accounts and requests. Verification and session secrets aren’t exposed to page JavaScript.'] },
  { title: 'Preferences', paragraphs: ['Theme choice and PWA-related preferences and accessibility settings may use browser local storage and cookies. We don’t require advertising and non-essential tracking for core service.'] },
  { title: 'Caching', items: ['App shell and static assets and versioned JavaScript/CSS and fonts and icons', 'Public category and content data and safe marketing imagery and verified public pages where configured', 'Service-worker runtime caches and PWA install metadata', 'No private messages and customer jobs and authentication and verification and payment and settings are cached for offline sharing'] },
  { title: 'Third parties', paragraphs: ['Essential infrastructure and image and font and verification and payment and analytics providers may set and read cookies when configured and required. We don’t claim analytics and advertising cookies are active. Review provider list and final CMP configuration before launch.'] },
  { title: 'Managing choices', items: ['Use browser cookie and site-data controls', 'Clear app data and uninstall PWA and clear service-worker cache', 'Use in-app preferences and log out on shared devices', 'Use any non-essential tracking choice presented at runtime', 'Contact privacy support for requests'] },
]
</script>

<template>
  <LegalPage title="Cookies and Local Storage" description="Essential cookies, preferences and PWA caches and third-party processing and how to manage them." :sections="sections" note="Draft template for review—match this page to actual enabled providers and cache configuration before publication." />
</template>
