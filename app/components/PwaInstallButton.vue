<script setup lang="ts">
const { $pwa } = useNuxtApp()

const showInstallPrompt = computed(() => $pwa?.showInstallPrompt ?? false)
const isPWAInstalled = computed(() => $pwa?.isPWAInstalled ?? false)
const offlineReady = computed(() => $pwa?.offlineReady ?? false)
const needRefresh = computed(() => $pwa?.needRefresh ?? false)

async function install() { await $pwa?.install() }
async function update() { await $pwa?.updateServiceWorker(true) }
</script>

<template>
  <div class="flex items-center gap-1">
    <UButton v-if="!isPWAInstalled && showInstallPrompt" label="Install app" icon="i-lucide-download" size="sm" color="neutral" variant="outline" @click="install" />
    <UButton v-else-if="isPWAInstalled" label="Installed" icon="i-lucide-circle-check" size="sm" color="neutral" variant="ghost" disabled />
    <UButton v-if="needRefresh" label="Update" icon="i-lucide-refresh-cw" size="sm" @click="update" />
    <UButton v-else-if="offlineReady" label="Ready offline" icon="i-lucide-cloud-check" size="sm" color="neutral" variant="ghost" disabled class="hidden lg:inline-flex" />
  </div>
</template>
