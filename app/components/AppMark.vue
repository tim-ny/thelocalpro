<script setup lang="ts">
withDefaults(defineProps<{ size?: 'sm' | 'md' }>(), { size: 'md' })
</script>

<template>
  <span class="flex items-center gap-2.5">
    <span
      class="flex items-center justify-center rounded-md bg-primary text-inverted shadow-sm"
      :class="size === 'sm' ? 'size-7' : 'size-8'"
    >
      <UIcon name="i-lucide-house" :class="size === 'sm' ? 'size-4' : 'size-5'" aria-hidden="true" />
    </span>
    <span class="font-semibold tracking-tight text-highlighted" :class="size === 'sm' ? 'text-sm' : 'text-base'">
      TheLocalPro
    </span>
  </span>
</template>
