<script setup lang="ts">
definePageMeta({ middleware: 'pro-auth' })
useSeoMeta({ title: 'Pro onboarding', robots: 'noindex, follow' })

const route = useRoute()
const isNew = computed(() => route.query.new === '1')
const { data } = await useFetch('/api/pro/profile')
if (data.value?.profile?.onboardingCompleted && !isNew.value) {
  await navigateTo('/pro/jobs', { replace: true })
}
</script>

<template>
  <UContainer class="py-8 sm:py-12">
    <div class="mx-auto max-w-4xl">
      <DashboardProBusinessProfileForm :mode="isNew ? 'settings' : 'onboarding'" :create-new="isNew" />
    </div>
  </UContainer>
</template>
