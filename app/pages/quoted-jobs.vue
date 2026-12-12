<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'auth' })
useSeoMeta({ title: 'Quoted jobs', robots: 'noindex, follow' })
</script>

<template>
  <DashboardShell v-slot="{ quotedJobs, pending }" active-tab="quoted">
    <DashboardJobList title="Quoted jobs" description="Jobs with proposals + quote comparisons." :jobs="quotedJobs" :pending="pending" empty-description="When pros respond, compare scope + price + warranty + timeline + verification." empty-icon="i-lucide-badge-dollar-sign" />
  </DashboardShell>
</template>
