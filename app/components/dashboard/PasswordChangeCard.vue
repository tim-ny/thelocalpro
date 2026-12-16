<script setup lang="ts">
const saving = ref(false)
const notice = ref<{ color: 'success' | 'error'; title: string; description?: string } | null>(null)
const state = reactive({ currentPassword: '', newPassword: '', confirmPassword: '' })

async function changePassword() {
  saving.value = true
  notice.value = null
  try {
    await $fetch('/api/auth/change-password', { method: 'POST', body: { ...state } })
    state.currentPassword = ''
    state.newPassword = ''
    state.confirmPassword = ''
    notice.value = { color: 'success', title: 'Password updated', description: 'Your password has been changed.' }
  } catch (e: any) {
    notice.value = { color: 'error', title: 'Could not update password', description: e?.data?.statusMessage || e?.message || 'Please try again.' }
  } finally { saving.value = false }
}
</script>

<template>
  <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
    <div class="flex items-center gap-2"><UIcon name="i-lucide-key-round" class="size-4 text-primary" aria-hidden="true" /><h3 class="font-semibold text-highlighted">Change password</h3></div>
    <p class="mt-2 text-sm leading-relaxed text-muted">Use a strong password you don’t use elsewhere.</p>
    <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
      <UFormField label="Current password" name="currentPassword" required class="sm:col-span-2"><UInput v-model="state.currentPassword" type="password" icon="i-lucide-lock" placeholder="Current password" class="w-full" /></UFormField>
      <UFormField label="New password" name="newPassword" required help="At least 8 characters."><UInput v-model="state.newPassword" type="password" icon="i-lucide-lock-keyhole" placeholder="New password" class="w-full" /></UFormField>
      <UFormField label="Confirm new password" name="confirmPassword" required><UInput v-model="state.confirmPassword" type="password" icon="i-lucide-lock-keyhole" placeholder="Confirm new password" class="w-full" /></UFormField>
    </div>
    <UAlert v-if="notice" class="mt-4" :color="notice.color" variant="subtle" :title="notice.title" :description="notice.description" />
    <div class="mt-5 flex justify-end"><UButton label="Update password" icon="i-lucide-shield-check" color="neutral" variant="outline" :loading="saving" @click="changePassword" /></div>
  </div>
</template>
