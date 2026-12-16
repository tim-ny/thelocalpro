<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'pro-onboarded' })
useSeoMeta({ title: 'Settings', robots: 'noindex, follow' })
</script>

<template>
  <DashboardProDashboardShell active-tab="settings">
    <DashboardProSettingsPage />
  </DashboardProDashboardShell>
</template>
