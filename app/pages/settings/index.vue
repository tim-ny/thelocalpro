<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'auth' })
useSeoMeta({ title: 'Settings', robots: 'noindex, follow' })
</script>

<template>
  <DashboardShell active-tab="settings"><DashboardSettingsPage /></DashboardShell>
</template>
