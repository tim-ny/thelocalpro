<script setup lang="ts">
import { footerColumns, siteConfig, socialLinks } from '../data/landing'

const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="hidden border-t border-default bg-default md:block">
    <UContainer class="py-12">
      <div class="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <!-- Brand -->
        <div class="lg:col-span-3">
          <AppLogo />
          <p class="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            {{ siteConfig.tagline }} Verified pros. Secure payments. Real reviews.
          </p>
          <div class="mt-6 flex items-center gap-1">
            <UButton
              v-for="social in socialLinks"
              :key="social.label"
              :to="social.to"
              :icon="social.icon"
              :aria-label="social.label"
              color="neutral"
              variant="ghost"
              size="sm"
              target="_blank"
              rel="noopener noreferrer"
              square
            />
          </div>
        </div>

        <!-- Columns -->
        <div class="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-9 lg:grid-cols-6">
          <div v-for="column in footerColumns" :key="column.title" class="min-w-0">
            <h3 class="text-sm font-semibold text-highlighted">{{ column.title }}</h3>
            <ul class="mt-4 space-y-2.5">
              <li v-for="link in column.links" :key="link.label + link.to">
                <NuxtLink
                  :to="link.to"
                  class="text-sm text-muted transition-colors duration-150 hover:text-highlighted"
                >
                  {{ link.label }}
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </UContainer>

    <UContainer class="flex flex-col-reverse items-center justify-between gap-4 border-t border-default py-4 sm:flex-row">
      <p class="text-sm text-muted">
        © {{ currentYear }} {{ siteConfig.name }}. All rights reserved.
        Stock photos via
        <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" class="underline hover:text-highlighted">Unsplash</a>.
      </p>
      <div class="flex items-center gap-4">
        <NuxtLink to="/privacy" class="text-sm text-muted hover:text-muted">Privacy</NuxtLink>
        <NuxtLink to="/terms" class="text-sm text-muted hover:text-muted">Terms</NuxtLink>
        <NuxtLink to="/accessibility" class="text-sm text-muted hover:text-muted">Accessibility</NuxtLink>
      </div>
    </UContainer>
  </footer>
</template>
