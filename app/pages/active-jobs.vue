<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'customer-auth' })
useSeoMeta({ title: 'Active jobs', robots: 'noindex, follow' })

const { open: openPostJobModal } = usePostJobModal()
</script>

<template>
  <DashboardShell v-slot="{ activeJobs, cancelledJobs, pending }" active-tab="active">
    <DashboardJobList
      title="Jobs awaiting quotes"
      :jobs="activeJobs"
      :pending="pending"
      allow-cancel
      allow-undo-cancel
      status-action-scope="customer"
      empty-description="When you post a job, it will appear here while local pros send quotes."
      empty-icon="i-lucide-circle-dot"
      :action-click="openPostJobModal"
    />

    <DashboardJobList
      v-if="(cancelledJobs?.length || 0) > 0"
      title="Recently cancelled (undo available)"
      :jobs="cancelledJobs"
      :pending="pending"
      allow-undo-cancel
      status-action-scope="customer"
      empty-description="Recently cancelled jobs appear here for 10 minutes."
      empty-icon="i-lucide-undo-2"
      action-label="Post a job"
      :action-click="openPostJobModal"
    />
  </DashboardShell>
</template>
