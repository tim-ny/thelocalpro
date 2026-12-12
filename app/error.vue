<script setup lang="ts">
import type { NuxtError } from 'nuxt/app'

const props = defineProps<{ error: NuxtError }>()

const statusCode = computed(() => Number(props.error.statusCode || props.error.status || 500))

const content = computed(() => {
  switch (statusCode.value) {
    case 404:
      return { title: 'This page can’t be found.', description: 'Check the address or return home. The link may have moved or never existed.', icon: 'i-lucide-search-x', label: 'Page not found' }
    case 501:
      return { title: 'This feature isn’t available yet.', description: 'The route is recognized, but this part of TheLocalPro hasn’t been implemented. Check back or explore what’s ready.', icon: 'i-lucide-construction', label: 'Not implemented' }
    case 503:
      return { title: 'TheLocalPro is temporarily unavailable.', description: 'We can’t reach what we need right now. Try again in a moment; no changes have been assumed.', icon: 'i-lucide-cloud-off', label: 'Service unavailable' }
    case 401:
      return { title: 'Log in to continue.', description: 'Your session may have expired. Sign in + return to this page.', icon: 'i-lucide-lock', label: 'Authentication required' }
    case 403:
      return { title: 'You don’t have access.', description: 'This account can’t open that page. Return home or ask for help.', icon: 'i-lucide-shield-alert', label: 'Access denied' }
    case 429:
      return { title: 'Too many requests.', description: 'Wait a moment + try again. Your session + saved details remain intact.', icon: 'i-lucide-timer-reset', label: 'Slow down' }
    case 500:
      return { title: 'Something went wrong.', description: 'We couldn’t complete that request. Try again or return home; no sensitive error details are shown.', icon: 'i-lucide-circle-alert', label: 'Server error' }
    default:
      return { title: 'We couldn’t open this page.', description: 'Check the address + try again, or return home.', icon: 'i-lucide-circle-alert', label: 'Unexpected error' }
  }
})

useSeoMeta({ title: content.value.title, robots: 'noindex, nofollow' })
useHead({ htmlAttrs: { lang: 'en' } })

async function retry() { await clearError(); reloadNuxtApp() }
async function goToLogin() { await clearError({ redirect: '/login' }) }
</script>

<template>
  <UApp>
    <div class="flex min-h-screen flex-col bg-default text-default">
      <header class="border-b border-default"><UContainer class="flex h-16 items-center justify-between"><AppLogo size="sm" /><UColorModeButton color="neutral" variant="ghost" /></UContainer></header>
      <UMain class="flex flex-1 items-center"><UContainer class="w-full max-w-3xl px-4 py-14 sm:px-6">
        <UCard class="mx-auto max-w-xl" variant="subtle" :ui="{ body: 'p-6 text-center sm:p-10' }">
          <div class="mx-auto flex size-12 items-center justify-center rounded-md bg-primary/10 text-primary"><UIcon :name="content.icon" class="size-6" aria-hidden="true" /></div>
          <UBadge color="neutral" variant="subtle" class="mt-5">{{ content.label }}</UBadge>
          <p class="mt-4 text-sm font-semibold text-primary">{{ statusCode }}</p>
          <h1 class="mt-2 text-balance text-2xl font-semibold tracking-tight text-highlighted sm:text-3xl">{{ content.title }}</h1>
          <p class="mx-auto mt-4 max-w-md leading-relaxed text-muted">{{ content.description }}</p>
          <div class="mt-7 flex flex-col justify-center gap-3 sm:flex-row"><UButton label="Try again" icon="i-lucide-refresh-cw" @click="retry" /><UButton label="Back home" to="/" color="neutral" variant="outline" /></div>
          <div class="mt-4 flex flex-wrap justify-center gap-3 text-sm"><UButton v-if="statusCode === 401" label="Log in" to="/login" size="sm" variant="ghost" /><UButton v-if="statusCode === 404" label="Browse categories" to="/categories" size="sm" variant="ghost" /><UButton label="Get support" :to="statusCode === 501 || statusCode === 503 ? '/support' : '/contact'" size="sm" variant="ghost" /></div>
          <p v-if="statusCode === 503" class="mt-5 text-xs text-muted">Check your connection. Nothing will be sent or saved until the app can reconnect safely.</p>
        </UCard>

        <div v-if="statusCode === 404" class="mx-auto mt-8 max-w-xl"><UCard variant="outline"><h2 class="text-sm font-semibold text-highlighted">Where to go next</h2><ul class="mt-3 grid gap-2 text-sm text-muted sm:grid-cols-3"><li><UButton to="/find-pros" label="Find pros" variant="ghost" size="sm" /></li><li><UButton to="/post-job" label="Post a job" variant="ghost" size="sm" /></li><li><UButton to="/help" label="Help" variant="ghost" size="sm" /></li></ul></UCard></div>

        <!-- Keep login recovery quiet + available without exposing diagnostics. -->
        <UButton v-if="statusCode === 401" class="mt-4" label="Use another account" size="sm" variant="ghost" @click="goToLogin" />
      </UContainer></UMain>
      <footer class="border-t border-default py-4"><UContainer class="text-center text-xs text-muted">TheLocalPro · Simple help for your home</UContainer></footer>
    </div>
  </UApp>
</template>
