<script setup lang="ts">
const props = withDefaults(defineProps<{ section?: string }>(), { section: '' })

const settingsGroups = [
  { title: 'Personal', items: [
    { label: 'Profile', value: 'profile', icon: 'i-lucide-user' },
    { label: 'Appearance', value: 'appearance', icon: 'i-lucide-palette' },
  ] },
  { title: 'Account', items: [
    { label: 'Job preferences', value: 'job-preferences', icon: 'i-lucide-sliders-horizontal' },
    { label: 'Security', value: 'security', icon: 'i-lucide-shield-check' },
    { label: 'Privacy', value: 'privacy', icon: 'i-lucide-lock' },
  ] },
  { title: 'Notifications', items: [
    { label: 'Notifications', value: 'notifications', icon: 'i-lucide-bell' },
  ] },
  { title: 'Support', items: [
    { label: 'Help', value: 'help', icon: 'i-lucide-circle-help' },
    { label: 'Support', value: 'support', icon: 'i-lucide-life-buoy' },
    { label: 'Accessibility', value: 'accessibility', icon: 'i-lucide-accessibility' },
  ] },
]

const currentItem = computed(() => settingsGroups.flatMap(group => group.items).find(item => item.value === props.section))
</script>

<template>
  <nav class="md:hidden" aria-label="Mobile settings navigation">
    <div class="mb-4 flex items-center gap-3"><UButton v-if="section" to="/settings" icon="i-lucide-arrow-left" color="neutral" variant="ghost" size="sm" square aria-label="Back to settings" /><div class="min-w-0"><p class="text-xs text-muted">Settings</p><h2 class="truncate text-lg font-semibold tracking-tight text-highlighted">{{ currentItem?.label || 'Choose a setting' }}</h2></div></div>
    <!-- Mobile settings hub / grouped subtabs. -->
    <div v-if="!section" class="space-y-4"><UCard v-for="group in settingsGroups" :key="group.title" variant="subtle" :ui="{ body:'p-3' }"><h3 class="mb-2 px-2 text-xs font-semibold text-muted">{{ group.title }}</h3><div class="space-y-1"><UButton v-for="item in group.items" :key="item.value" :to="`/settings/${item.value}`" :icon="item.icon" :label="item.label" color="neutral" variant="ghost" block class="justify-start" trailing-icon="i-lucide-chevron-right" /></div></UCard></div>
  </nav>
</template>
