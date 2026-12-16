<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'pro-onboarded' })
useSeoMeta({ title: 'Quoted jobs', robots: 'noindex, follow' })
</script>

<template>
  <DashboardProDashboardShell v-slot="{ quotedJobs, pending }" active-tab="quoted">
    <DashboardJobList title="Quoted jobs" :jobs="quotedJobs" :pending="pending" empty-description="Jobs you’ve quoted will appear here." empty-icon="i-lucide-badge-dollar-sign" action-label="Find jobs" action-to="/pro/jobs" />
  </DashboardProDashboardShell>
</template>
