<script setup lang="ts">
import { footerColumns, siteConfig, socialLinks } from '../data/landing'

const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="hidden border-t border-default bg-default md:block">
    <UContainer class="border-x border-default/60 py-14">
      <div class="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <!-- Brand -->
        <div class="lg:col-span-3">
          <AppMark />
          <p class="mt-4 max-w-xs text-[13px] leading-relaxed text-muted">
            {{ siteConfig.tagline }} Verified pros. Secure escrow. Real reviews.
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
            <h3 class="font-mono text-[11px] font-medium uppercase tracking-wider text-muted">
              {{ column.title }}
            </h3>
            <ul class="mt-4 space-y-2.5">
              <li v-for="link in column.links" :key="link.label + link.to">
                <NuxtLink
                  :to="link.to"
                  class="text-[13px] text-default/80 transition-colors duration-150 hover:text-highlighted"
                >
                  {{ link.label }}
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </UContainer>

    <div class="border-t border-default">
      <UContainer class="flex flex-col-reverse items-center justify-between gap-4 border-x border-default/60 py-4 sm:flex-row">
        <p class="text-xs text-muted">
          © {{ currentYear }} {{ siteConfig.name }}. All rights reserved.
          Stock photos via
          <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" class="underline hover:text-highlighted">Unsplash</a>.
        </p>
        <div class="flex items-center gap-5">
          <NuxtLink to="/privacy" class="text-xs text-muted transition-colors hover:text-highlighted">Privacy</NuxtLink>
          <NuxtLink to="/terms" class="text-xs text-muted transition-colors hover:text-highlighted">Terms</NuxtLink>
          <NuxtLink to="/accessibility" class="text-xs text-muted transition-colors hover:text-highlighted">Accessibility</NuxtLink>
        </div>
      </UContainer>
    </div>
  </footer>
</template>
