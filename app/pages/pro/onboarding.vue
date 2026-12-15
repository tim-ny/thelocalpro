<script setup lang="ts">
definePageMeta({ middleware: 'pro-auth' })
useSeoMeta({ title: 'Pro onboarding', robots: 'noindex, follow' })

const { data } = await useFetch('/api/pro/profile')
if (data.value?.profile?.onboardingCompleted) {
  await navigateTo('/pro/settings/business', { replace: true })
}
</script>

<template>
  <UContainer class="py-8 sm:py-12">
    <div class="mx-auto max-w-4xl">
      <DashboardProBusinessProfileForm mode="onboarding" />
    </div>
  </UContainer>
</template>
