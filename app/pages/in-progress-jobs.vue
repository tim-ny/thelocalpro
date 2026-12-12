<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'auth' })
useSeoMeta({ title: 'In progress jobs', robots: 'noindex, follow' })
</script>

<template>
  <DashboardShell v-slot="{ inProgressJobs, pending }" active-tab="in-progress">
    <DashboardJobList title="In progress jobs" description="Scheduled + active work + verified progress." :jobs="inProgressJobs" :pending="pending" empty-description="Confirmed bookings + in-progress work will appear here with updates + proof." empty-icon="i-lucide-hammer" action-label="Find a pro" action-to="/find-pros" />
  </DashboardShell>
</template>
