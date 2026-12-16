<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'pro-onboarded' })
useSeoMeta({ title: 'Jobs in progress', robots: 'noindex, follow' })
</script>

<template>
  <DashboardProDashboardShell v-slot="{ inProgressJobs, pending }" active-tab="in-progress">
    <DashboardJobList title="Jobs in progress" :jobs="inProgressJobs" :pending="pending" empty-description="Jobs you’re working on will appear here." empty-icon="i-lucide-hammer" action-label="View quoted jobs" action-to="/pro/quoted" />
  </DashboardProDashboardShell>
</template>
