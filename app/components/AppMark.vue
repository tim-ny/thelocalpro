<script setup lang="ts">
withDefaults(defineProps<{ size?: 'sm' | 'md' }>(), { size: 'md' })
</script>

<template>
  <span class="flex items-center gap-2.5">
    <span
      class="flex items-center justify-center rounded-lg bg-primary text-inverted shadow-2xs"
      :class="size === 'sm' ? 'size-6' : 'size-7'"
    >
      <UIcon name="i-lucide-layers" :class="size === 'sm' ? 'size-3.5' : 'size-4'" aria-hidden="true" />
    </span>
    <span
      class="font-semibold tracking-[-0.02em] text-highlighted"
      :class="size === 'sm' ? 'text-sm' : 'text-[15px]'"
    >
      TheLocalPro
    </span>
  </span>
</template>
