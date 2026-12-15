<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'customer-auth' })
useSeoMeta({ title: 'Settings', robots: 'noindex, follow' })
</script>

<template>
  <DashboardShell active-tab="settings"><DashboardSettingsPage /></DashboardShell>
</template>
