<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'customer-auth' })
useSeoMeta({ title: 'Quoted jobs', robots: 'noindex, follow' })

const { open: openPostJobModal } = usePostJobModal()
</script>

<template>
  <DashboardShell v-slot="{ quotedJobs, pending }" active-tab="quoted">
    <DashboardJobList title="Quoted jobs" :jobs="quotedJobs" :pending="pending" empty-description="When pros respond, compare scope + price + warranty + timeline + verification." empty-icon="i-lucide-badge-dollar-sign" :action-click="openPostJobModal" />
  </DashboardShell>
</template>
