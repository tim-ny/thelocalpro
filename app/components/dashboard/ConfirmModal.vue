<script setup lang="ts">
const props = withDefaults(defineProps<{
  open: boolean
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  color?: 'primary' | 'error' | 'neutral'
}>(), { confirmLabel: 'Confirm', cancelLabel: 'Cancel', color: 'primary' })
const emit = defineEmits<{ 'update:open': [value: boolean]; confirm: [] }>()
</script>

<template>
  <UModal :open="open" :title="title" :description="description" @update:open="emit('update:open', $event)">
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton :label="cancelLabel" color="neutral" variant="ghost" @click="emit('update:open', false)" />
        <UButton :label="confirmLabel" :color="color" @click="emit('confirm')" />
      </div>
    </template>
  </UModal>
</template>
