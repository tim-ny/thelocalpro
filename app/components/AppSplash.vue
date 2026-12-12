<script setup lang="ts">
const showSplash = ref(true)

onMounted(() => {
  window.setTimeout(() => { showSplash.value = false }, 450)
})
</script>

<template>
  <div
    v-if="showSplash"
    class="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-default px-6"
    role="status"
    aria-label="Loading TheLocalPro"
  >
    <AppMark size="md" />
    <p class="text-sm font-medium text-muted">Find verified local pros</p>
  </div>
</template>
