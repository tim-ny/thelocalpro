<script setup lang="ts">
import type { DashboardResponse } from '../../../shared/types/dashboard'

type SettingsSection = 'profile' | 'contact' | 'notifications' | 'security' | 'appearance' | 'job-preferences' | 'privacy' | 'help' | 'support' | 'accessibility'

const route = useRoute()
const { clear, user } = useUserSession()

const settingsGroups = [
  { title: 'Personal', items: [
    { label: 'Profile', value: 'profile', icon: 'i-lucide-user' },
    { label: 'Contact details', value: 'contact', icon: 'i-lucide-contact' },
    { label: 'Appearance', value: 'appearance', icon: 'i-lucide-palette' },
  ] },
  { title: 'Jobs', items: [
    { label: 'Job preferences', value: 'job-preferences', icon: 'i-lucide-sliders-horizontal' },
  ] },
  { title: 'Account', items: [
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

const section = computed<SettingsSection>(() => String(route.params.section || 'profile') as SettingsSection)

const { data } = await useAsyncData<DashboardResponse>('customer-dashboard', () => $fetch('/api/dashboard'))
const profile = computed(() => data.value?.profile)
const stats = computed(() => data.value?.stats ?? { active: 0, quoted: 0, inProgress: 0, unreadMessages: 0 })
const displayName = computed(() => profile.value?.name || profile.value?.email || user.value?.email || 'Your account')
const memberSince = computed(() => profile.value?.memberSince ? new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(new Date(profile.value.memberSince)) : 'Recently')

function menuItems(items: { label: string; value: string; icon: string }[]) { return items.map(item => ({ ...item, to: `/settings/${item.value}`, active: section.value === item.value })) }
async function logout() { await clear(); await navigateTo('/login') }
</script>

<template>
  <UCard>
    <div class="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><h2 class="text-xl font-semibold tracking-tight text-highlighted">Settings</h2><p class="mt-1 text-sm text-muted">Profile, jobs, account, notifications + support.</p></div><UBadge color="neutral" variant="subtle">{{ displayName }}</UBadge></div>
    <div class="grid gap-5 md:grid-cols-[15rem_minmax(0,1fr)]">
      <aside class="space-y-5 border-default md:border-r md:pr-4" aria-label="Settings sections"><div v-for="group in settingsGroups" :key="group.title"><h3 class="mb-2 px-2 text-xs font-semibold text-muted">{{ group.title }}</h3><UNavigationMenu :items="menuItems(group.items)" orientation="vertical" class="-mx-1" /></div></aside>

      <div class="min-w-0">
        <div v-if="section === 'profile'"><div class="flex items-center gap-4"><UAvatar :src="profile?.avatarUrl || undefined" :alt="displayName" size="lg" /><div><h3 class="font-semibold text-highlighted">{{ displayName }}</h3><p class="text-sm text-muted">{{ profile?.email }}</p></div></div><dl class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"><div class="rounded-md border border-default p-4"><dt class="text-xs text-muted">Name</dt><dd class="mt-1 text-sm">{{ displayName }}</dd></div><div class="rounded-md border border-default p-4"><dt class="text-xs text-muted">Member since</dt><dd class="mt-1 text-sm">{{ memberSince }}</dd></div></dl><div class="mt-5 flex flex-wrap gap-2"><UButton to="/post-job" label="Post a job" /><UButton to="/support" label="Support" variant="outline" color="neutral" /></div><p class="mt-4 text-xs text-muted">Profile editing isn’t connected yet.</p></div>

        <div v-else-if="section === 'contact'" class="space-y-3"><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Email</p><p class="mt-1 text-sm text-muted">{{ profile?.email }}</p><UBadge class="mt-2" :color="profile?.emailVerified ? 'success' : 'warning'" variant="subtle">{{ profile?.emailVerified ? 'Verified' : 'Verification pending' }}</UBadge></div><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Phone</p><p class="mt-1 text-sm text-muted">{{ profile?.phone || 'Not added' }}</p><UBadge class="mt-2" :color="profile?.phoneVerified ? 'success' : 'warning'" variant="subtle">{{ profile?.phoneVerified ? 'Verified' : 'Verification pending' }}</UBadge></div><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Location</p><p class="mt-1 text-sm text-muted">{{ profile?.location || 'Not added' }}</p></div><p class="text-xs text-muted">Contact verification is checked when you post a job. Contact editing isn’t connected yet.</p></div>

        <div v-else-if="section === 'notifications'" class="space-y-4"><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Inbox</p><p class="mt-1 text-sm text-muted">{{ stats.unreadMessages }} unread message<span v-if="stats.unreadMessages !== 1">s</span>.</p><UButton to="/inbox" label="Open inbox" icon="i-lucide-inbox" size="sm" class="mt-3" /></div><UCheckbox :model-value="profile?.marketingOptIn ?? false" disabled name="marketingOptIn" label="Product updates" description="Current marketing preference; editing will be added." /><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Essential notifications</p><p class="mt-1 text-sm text-muted">Account verification, job, message + booking notifications keep customers + pros informed.</p></div><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Optional reminders</p><p class="mt-1 text-sm text-muted">Maintenance, home-project + marketing preferences can be separated when those features are added.</p></div></div>

        <div v-else-if="section === 'security'" class="space-y-3"><div class="flex items-center justify-between gap-4 rounded-md border border-default p-4"><div><p class="font-medium text-highlighted">Email verification</p><p class="text-sm text-muted">{{ profile?.emailVerified ? 'Contact email verified' : 'Verification pending' }}</p></div><UBadge :color="profile?.emailVerified ? 'success' : 'warning'" variant="subtle">{{ profile?.emailVerified ? 'Verified' : 'Pending' }}</UBadge></div><div class="flex items-center justify-between gap-4 rounded-md border border-default p-4"><div><p class="font-medium text-highlighted">Phone verification</p><p class="text-sm text-muted">{{ profile?.phoneVerified ? 'Phone verified' : 'Verification pending' }}</p></div><UBadge :color="profile?.phoneVerified ? 'success' : 'warning'" variant="subtle">{{ profile?.phoneVerified ? 'Verified' : 'Pending' }}</UBadge></div><div class="flex items-center justify-between gap-4 rounded-md border border-default p-4"><div><p class="font-medium text-highlighted">Session security</p><p class="text-sm text-muted">Secure sealed session cookies + authentication rate limiting.</p></div><UButton label="Log out" icon="i-lucide-log-out" variant="solid" color="error" @click="logout" /></div><div class="flex items-center justify-between gap-4 rounded-md border border-default p-4"><div><p class="font-medium text-highlighted">Password</p><p class="text-sm text-muted">Dedicated reset + password change aren’t added; request support.</p></div><UButton to="/support" label="Request help" variant="outline" color="neutral" /></div></div>

        <div v-else-if="section === 'appearance'"><div class="flex items-center justify-between gap-4 rounded-md border border-default p-4"><div><p class="font-medium text-highlighted">Theme</p><p class="text-sm text-muted">Light + dark mode.</p></div><UColorModeButton /></div></div>

        <div v-else-if="section === 'job-preferences'" class="space-y-3"><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Location</p><p class="mt-1 text-sm text-muted">{{ profile?.location || 'Add a location when posting a job.' }}</p></div><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Categories + scope</p><p class="mt-1 text-sm text-muted">Choose a category + add photos + scope when posting. Saved category preferences + service-area matching aren’t added yet.</p></div><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Saved pros</p><p class="mt-1 text-sm text-muted">Saved pros persistence isn’t connected yet.</p><UButton to="/saved" label="Open saved pros" size="sm" variant="outline" color="neutral" class="mt-3" /></div><UButton to="/post-job" label="Post a job" /></div>

        <div v-else-if="section === 'privacy'" class="space-y-3"><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Policy + choices</p><p class="mt-1 text-sm text-muted">Review privacy + terms + cookie policy + accessibility.</p><div class="mt-3 flex flex-wrap gap-2"><UButton to="/privacy" label="Privacy" size="sm" variant="outline" color="neutral" /><UButton to="/terms" label="Terms" size="sm" variant="outline" color="neutral" /><UButton to="/cookies" label="Cookies" size="sm" variant="outline" color="neutral" /></div></div><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Account data + safety</p><p class="mt-1 text-sm text-muted">Request support for access, correction, export + deletion. PWA caches aren’t shared across accounts.</p><UButton to="/support" label="Privacy request" size="sm" variant="outline" color="neutral" class="mt-3" /></div></div>

        <div v-else-if="section === 'help'" class="space-y-3"><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Help Center</p><p class="mt-1 text-sm text-muted">Guides for finding pros, posting jobs, quotes, scheduling, payments + verification.</p><UButton to="/help" label="Open help" size="sm" variant="outline" color="neutral" class="mt-3" /></div><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">FAQ + troubleshooting</p><p class="mt-1 text-sm text-muted">Account verification, inbox, responsive + PWA install, payments + disputes.</p><UButton to="/support" label="Support Center" size="sm" variant="outline" color="neutral" class="mt-3" /></div></div>

        <div v-else-if="section === 'support'" class="space-y-3"><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Contact support</p><p class="mt-1 text-sm text-muted">Questions, safety + disputes + account issues. Keep verification codes + passwords out of messages.</p><UButton to="/contact" label="Contact form" size="sm" class="mt-3" /></div><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Report a concern</p><p class="mt-1 text-sm text-muted">Report fraud, inappropriate content, suspicious accounts + incomplete work.</p><UButton to="/support" label="Report + get help" size="sm" variant="outline" color="neutral" class="mt-3" /></div></div>

        <div v-else-if="section === 'accessibility'"><div class="rounded-md border border-default p-4"><p class="font-medium text-highlighted">Accessibility</p><p class="mt-1 text-sm text-muted">Keyboard navigation, responsive layouts, contrast + reduced-motion + feedback.</p><div class="mt-3 flex flex-wrap gap-2"><UButton to="/accessibility" label="Accessibility statement" size="sm" variant="outline" color="neutral" /><UButton :to="`mailto:support@thelocalpro.com?subject=Accessibility%20feedback`" label="Send feedback" size="sm" variant="ghost" /></div></div></div>
      </div>
    </div>
  </UCard>
</template>
