<script setup lang="ts">
type SettingsSection = 'personal' | 'business' | 'notifications' | 'security' | 'support'
const route = useRoute()
const { clear, fetch: refreshSession } = useUserSession()
const section = computed<SettingsSection>(() => String(route.params.section || 'personal') as SettingsSection)

const { data: pro } = useNuxtData<any>('pro-dashboard')
const requestFetch = useRequestFetch()
const { data: profileData, refresh } = await useAsyncData('pro-profile-settings', () => requestFetch('/api/pro/profile'))

const business = computed(() => profileData.value?.profile)
const owner = computed(() => profileData.value?.user)

const groups = [
  { title: 'Personal', items: [
    { label: 'Owner profile', value: 'personal', icon: 'i-lucide-user' },
    { label: 'Business profile', value: 'business', icon: 'i-lucide-building-2' },
    { label: 'Security', value: 'security', icon: 'i-lucide-shield-check' },
  ] },
  { title: 'Preferences', items: [
    { label: 'Notifications', value: 'notifications', icon: 'i-lucide-bell' },
  ] },
  { title: 'Support', items: [
    { label: 'Support', value: 'support', icon: 'i-lucide-life-buoy' },
  ] },
]

function menuItems(items: { label: string; value: string; icon: string }[]) { return items.map(item => ({ ...item, to: `/pro/settings/${item.value}`, active: section.value === item.value })) }
async function logout() { await clear(); await navigateTo('/login') }

const logoInput = ref<HTMLInputElement | null>(null)
const logoSaving = ref(false)
async function onLogoChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  logoSaving.value = true
  try {
    const form = new FormData()
    form.append('logo', file, file.name)
    await $fetch('/api/pro/logo', { method: 'POST', body: form })
    await refresh(); await refreshNuxtData('pro-dashboard')
  } finally { logoSaving.value = false; if (logoInput.value) logoInput.value.value = '' }
}
</script>

<template>
  <UCard>
    <h2 class="sr-only">Settings</h2>
    <div class="grid gap-5 md:grid-cols-[15rem_minmax(0,1fr)]">
      <aside class="hidden space-y-5 border-default md:block md:border-r md:pr-4" aria-label="Settings sections">
        <div v-for="group in groups" :key="group.title">
          <h3 class="mb-2 px-2 text-xs font-semibold text-muted">{{ group.title }}</h3>
          <UNavigationMenu :items="menuItems(group.items)" orientation="vertical" class="-mx-1" />
        </div>
      </aside>

      <div class="min-w-0 space-y-6">
        <div class="flex gap-2 overflow-x-auto md:hidden">
          <UButton v-for="item in groups.flatMap(g => g.items)" :key="item.value" :to="`/pro/settings/${item.value}`" :label="item.label" :icon="item.icon" size="xs" :color="section === item.value ? 'primary' : 'neutral'" :variant="section === item.value ? 'soft' : 'ghost'" />
        </div>
        <div v-if="section === 'personal'" class="space-y-6">
          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <div class="flex items-center gap-2"><UIcon name="i-lucide-user-round" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Owner details</h3></div>
            <p class="mt-2 text-sm text-muted">The owner account manages this business.</p>
            <dl class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div class="rounded-md border border-default p-4"><dt class="text-xs text-muted">Name</dt><dd class="mt-1 text-sm font-medium text-highlighted">{{ owner?.name || '—' }}</dd></div>
              <div class="rounded-md border border-default p-4"><dt class="text-xs text-muted">Email</dt><dd class="mt-1 break-all text-sm font-medium text-highlighted">{{ owner?.email || '—' }}</dd></div>
              <div class="rounded-md border border-default p-4"><dt class="text-xs text-muted">Phone</dt><dd class="mt-1 text-sm font-medium text-highlighted">{{ owner?.phone || '—' }}</dd></div>
              <div class="rounded-md border border-default p-4"><dt class="text-xs text-muted">Role</dt><dd class="mt-1 text-sm font-medium text-highlighted">Service provider (owner)</dd></div>
            </dl>
          </div>
        </div>

        <div v-else-if="section === 'business'" class="space-y-6">
          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <div class="flex flex-col gap-5 sm:flex-row sm:items-center">
              <button type="button" class="group relative shrink-0 self-start rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label="Change business logo" @click="logoInput?.click()">
                <UAvatar :src="business?.logo || pro?.business?.logo || undefined" :alt="business?.businessName || 'Business logo'" class="size-24 rounded-xl text-2xl ring-1 ring-default" />
                <span class="absolute inset-0 flex items-center justify-center rounded-xl bg-black/35 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"><UIcon name="i-lucide-camera" class="size-5" /></span>
              </button>
              <div>
                <p class="text-base font-semibold text-highlighted">{{ business?.businessName || 'Business profile' }}</p>
                <p class="mt-1 text-sm text-muted">Upload your business logo. This represents your business (not a personal profile picture).</p>
                <div class="mt-3"><UButton label="Change logo" icon="i-lucide-upload" color="neutral" variant="outline" size="sm" :loading="logoSaving" @click="logoInput?.click()" /></div>
                <input ref="logoInput" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="onLogoChange">
              </div>
            </div>
          </div>
          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-2"><UIcon name="i-lucide-building-2" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Business information</h3></div>
              <UButton to="/pro/onboarding" label="Edit" icon="i-lucide-pencil" color="neutral" variant="outline" size="sm" />
            </div>
            <dl class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
              <div><dt class="text-muted">Business name</dt><dd class="mt-1 font-medium text-highlighted">{{ business?.businessName || '—' }}</dd></div>
              <div><dt class="text-muted">Category</dt><dd class="mt-1 font-medium text-highlighted">{{ business?.category?.name || '—' }}</dd></div>
              <div><dt class="text-muted">Location</dt><dd class="mt-1 font-medium text-highlighted">{{ business?.location || '—' }}</dd></div>
              <div><dt class="text-muted">Website</dt><dd class="mt-1 font-medium text-highlighted">{{ business?.website || '—' }}</dd></div>
              <div class="sm:col-span-2"><dt class="text-muted">Specializations</dt><dd class="mt-2 flex flex-wrap gap-2"><UBadge v-for="s in (business?.services || [])" :key="s.id" color="neutral" variant="subtle">{{ s.name }}</UBadge><span v-if="!business?.services?.length" class="text-muted">—</span></dd></div>
              <div class="sm:col-span-2"><dt class="text-muted">Service areas</dt><dd class="mt-2 flex flex-wrap gap-2"><UBadge v-for="a in (business?.serviceAreas || [])" :key="a.id" color="neutral" variant="subtle">{{ a.name }}</UBadge><span v-if="!business?.serviceAreas?.length" class="text-muted">—</span></dd></div>
            </dl>
          </div>
        </div>

        <div v-else-if="section === 'notifications'" class="space-y-4">
          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <div class="flex items-center gap-2"><UIcon name="i-lucide-bell-ring" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Notifications</h3></div>
            <p class="mt-2 text-sm text-muted">Get notified about new matching jobs, messages, and quote updates. (Preferences can be expanded in settings.)</p>
          </div>
        </div>

        <div v-else-if="section === 'security'" class="space-y-4">
          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <div class="flex items-center gap-2"><UIcon name="i-lucide-shield-check" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Security</h3></div>
            <p class="mt-2 text-sm text-muted">Manage your account password and session.</p>
            <div class="mt-4"><UButton label="Log out" icon="i-lucide-log-out" color="error" variant="soft" @click="logout" /></div>
          </div>
        </div>

        <div v-else-if="section === 'support'" class="space-y-4">
          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <div class="flex items-center gap-2"><UIcon name="i-lucide-life-buoy" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Support</h3></div>
            <p class="mt-2 text-sm text-muted">Need help with your business account or leads?</p>
            <div class="mt-4"><UButton to="/contact" label="Contact support" icon="i-lucide-message-circle" color="neutral" variant="outline" /></div>
          </div>
        </div>
      </div>
    </div>
  </UCard>
</template>
