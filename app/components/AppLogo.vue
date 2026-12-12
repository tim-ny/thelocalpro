<script setup lang="ts">
withDefaults(defineProps<{ size?: 'sm' | 'md' }>(), { size: 'md' })
</script>

<template>
  <NuxtLink to="/" class="group" aria-label="TheLocalPro home">
    <AppMark :size="size" />
  </NuxtLink>
</template>
