<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'pro-onboarded' })
useSeoMeta({ title: 'Jobs in progress', robots: 'noindex, follow' })
</script>

<template>
  <DashboardProDashboardShell v-slot="{ inProgressJobs, handledJobs, pending }" active-tab="in-progress">
    <div class="space-y-8">
      <DashboardUpcomingBookings role="pro" />
      <DashboardJobList
        title="Jobs in progress"
        :jobs="inProgressJobs"
        :pending="pending"
        allow-complete
        status-action-scope="pro"
        empty-description="Jobs you’re working on will appear here."
        empty-icon="i-lucide-hammer"
        action-label="View quoted jobs"
        action-to="/pro/quoted"
      />

      <section class="space-y-3">
        <div class="flex items-end justify-between gap-3">
          <div>
            <h2 class="text-base font-semibold text-highlighted">Handled jobs</h2>
            <p class="mt-1 text-sm text-muted">Every job you’ve quoted or handled, including completed and cancelled work.</p>
          </div>
        </div>

        <DashboardJobList
          title="Handled jobs"
          :jobs="handledJobs"
          :pending="pending"
          empty-description="Jobs you’ve quoted on or handled will appear here with their status."
          empty-icon="i-lucide-briefcase-business"
          action-label="Find jobs"
          action-to="/pro/jobs"
        />
      </section>
    </div>
  </DashboardProDashboardShell>
</template>
