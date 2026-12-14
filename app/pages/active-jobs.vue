<script setup lang="ts">
import { demoActiveJobs } from '../data/dashboard'

definePageMeta({ layout: 'dashboard', middleware: 'auth' })
useSeoMeta({ title: 'Active jobs', robots: 'noindex, follow' })

const { open: openPostJobModal } = usePostJobModal()
</script>

<template>
  <DashboardShell v-slot="{ activeJobs, pending }" active-tab="active">
    <DashboardJobList title="Active jobs" :jobs="activeJobs.length ? activeJobs : demoActiveJobs" :pending="pending" empty-description="Post a job with clear scope + photos to start getting quotes." empty-icon="i-lucide-circle-dot" :action-click="openPostJobModal" />
  </DashboardShell>
</template>
