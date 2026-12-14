<script setup lang="ts">
const { isOpen, close } = usePostJobModal()

const isMobile = ref(false)
let mediaQuery: MediaQueryList | null = null

function syncViewport(event: MediaQueryList | MediaQueryListEvent) { isMobile.value = event.matches }

onMounted(() => {
  mediaQuery = window.matchMedia('(max-width: 639px)')
  isMobile.value = mediaQuery.matches
  mediaQuery.addEventListener('change', syncViewport)
})

onUnmounted(() => {
  mediaQuery?.removeEventListener('change', syncViewport)
})

async function onPosted() {
  close()
  await navigateTo('/active-jobs')
  await refreshNuxtData('customer-dashboard')
}

async function onVerify() {
  close()
  await navigateTo('/settings/security')
}
</script>

<template>
  <!-- Bottom sheet on mobile, centered modal on larger screens. -->
  <UDrawer
    v-if="isMobile"
    v-model:open="isOpen"
    direction="bottom"
    title="Post a job"
    description="Add the details pros need to quote accurately."
    close
    :ui="{
      content: 'max-h-[88dvh]',
      body: 'min-h-0 overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))]',
    }"
  >
    <template #body>
      <JobPostForm compact @posted="onPosted" @verify="onVerify" />
    </template>
  </UDrawer>

  <UModal
    v-else
    v-model:open="isOpen"
    title="Post a job"
    description="Add the details pros need to quote accurately."
    :ui="{
      content: 'sm:max-w-2xl max-h-[calc(100dvh-2rem)]',
      body: 'min-h-0 overflow-y-auto',
    }"
  >
    <template #body>
      <JobPostForm compact @posted="onPosted" @verify="onVerify" />
    </template>
  </UModal>
</template>
