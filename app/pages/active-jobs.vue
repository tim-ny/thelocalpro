<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'customer-auth' })
useSeoMeta({ title: 'Active jobs', robots: 'noindex, follow' })

const { open: openPostJobModal } = usePostJobModal()
</script>

<template>
  <DashboardShell v-slot="{ activeJobs, pending }" active-tab="active">
    <DashboardJobList
      title="Jobs awaiting quotes"
      :jobs="activeJobs"
      :pending="pending"
      allow-cancel
      status-action-scope="customer"
      empty-description="When you post a job, it will appear here while local pros send quotes."
      empty-icon="i-lucide-circle-dot"
      :action-click="openPostJobModal"
    />
  </DashboardShell>
</template>
