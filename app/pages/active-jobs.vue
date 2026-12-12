<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'auth' })
useSeoMeta({ title: 'Active jobs', robots: 'noindex, follow' })
</script>

<template>
  <DashboardShell v-slot="{ activeJobs, pending }" active-tab="active">
    <DashboardJobList title="Active jobs" description="Jobs posted + awaiting matching or a pro." :jobs="activeJobs" :pending="pending" empty-description="Post a job with clear scope + photos to start getting quotes." empty-icon="i-lucide-circle-dot" />
  </DashboardShell>
</template>
