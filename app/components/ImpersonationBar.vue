<script setup lang="ts">
const { user, fetch: fetchSession } = useUserSession()
const impersonating = computed(() => Boolean((user.value as any)?.impersonatedBy))
const name = computed(() => (user.value as any)?.name || (user.value as any)?.email || 'user')
const role = computed(() => (user.value as any)?.role || '')

async function stopImpersonation() {
  await $fetch('/api/admin/impersonate/stop', { method: 'POST' })
  await fetchSession()
  await navigateTo('/admin')
  await refreshNuxtData()
}
</script>

<template>
  <div v-if="impersonating" class="sticky top-0 z-[200] border-b border-amber-300 bg-amber-100 px-4 py-2 text-amber-950 shadow-sm">
    <div class="mx-auto flex max-w-7xl items-center justify-between gap-3">
      <div class="flex min-w-0 items-center gap-2 text-sm">
        <UIcon name="i-lucide-eye" class="size-4 shrink-0" />
        <p class="truncate font-medium">Impersonation mode — viewing as {{ name }} ({{ role }}). Actions are performed as this user.</p>
      </div>
      <UButton size="xs" color="neutral" variant="solid" label="Exit impersonation" icon="i-lucide-log-out" @click="stopImpersonation" />
    </div>
  </div>
</template>
