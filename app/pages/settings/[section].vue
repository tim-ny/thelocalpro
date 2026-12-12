<script setup lang="ts">
const knownSections = ['profile', 'contact', 'notifications', 'security', 'appearance', 'job-preferences', 'privacy', 'help', 'support', 'accessibility']

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
  validate(route) { return knownSections.includes(String(route.params.section)) },
})
useSeoMeta({ title: 'Settings', robots: 'noindex, follow' })
</script>

<template>
  <DashboardShell active-tab="settings"><DashboardSettingsPage /></DashboardShell>
</template>
