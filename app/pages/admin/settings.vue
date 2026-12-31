<script setup lang="ts">
definePageMeta({ layout:'admin', middleware:'admin-auth' })
const { user } = useUserSession()
</script>
<template>
  <div class="space-y-4">
    <div><h1 class="text-2xl font-bold text-highlighted">Settings</h1><p class="mt-1 text-sm text-muted">Admin account settings.</p></div>
    <UCard variant="outline">
      <div class="space-y-2 text-sm">
        <p><span class="text-muted">Name:</span> <span class="text-highlighted">{{ (user as any)?.name }}</span></p>
        <p><span class="text-muted">Email:</span> <span class="text-highlighted">{{ (user as any)?.email }}</span></p>
        <p><span class="text-muted">Role:</span> <span class="text-highlighted">{{ (user as any)?.role }}</span></p>
      </div>
    </UCard>
  </div>
</template>
