<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'pro-onboarded' })
const route = useRoute()
const section = String(route.params.section || 'personal')
const map: Record<string, string> = {
  personal: '/pro/settings/owner/profile',
  business: '/pro/settings/business/profile',
  notifications: '/pro/settings/owner/notifications',
  security: '/pro/settings/owner/security',
  support: '/pro/settings/owner/support',
}
await navigateTo(map[section] || '/pro/settings/owner/profile', { replace: true })
</script>
<template><div /></template>
