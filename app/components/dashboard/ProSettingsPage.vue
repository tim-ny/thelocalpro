<script setup lang="ts">
type SettingsArea = 'owner' | 'business'
type OwnerSection = 'profile' | 'notifications' | 'security' | 'support'
type BusinessSection = 'profile' | 'notifications' | 'security' | 'support'

const route = useRoute()
const { clear } = useUserSession()

const area = computed<SettingsArea>(() => (String(route.params.area || 'owner') === 'business' ? 'business' : 'owner'))
const section = computed(() => String(route.params.section || 'profile'))

const requestFetch = useRequestFetch()
const { data: profileData, refresh, pending } = await useAsyncData('pro-profile-settings', () => requestFetch('/api/pro/profile'), { lazy: true, default: () => null })

const business = computed(() => (profileData.value as any)?.profile)
const owner = computed(() => (profileData.value as any)?.user)

const ownerItems = [
  { label: 'Profile', value: 'profile', icon: 'i-lucide-user' },
  { label: 'Notifications', value: 'notifications', icon: 'i-lucide-bell' },
  { label: 'Security', value: 'security', icon: 'i-lucide-shield-check' },
  { label: 'Support', value: 'support', icon: 'i-lucide-life-buoy' },
]
const businessItems = [
  { label: 'Business profile', value: 'profile', icon: 'i-lucide-building-2' },
  { label: 'Notifications', value: 'notifications', icon: 'i-lucide-bell' },
  { label: 'Verification & security', value: 'security', icon: 'i-lucide-shield-check' },
  { label: 'Support', value: 'support', icon: 'i-lucide-life-buoy' },
]

const navItems = computed(() => (area.value === 'business' ? businessItems : ownerItems))
function to(areaValue: SettingsArea, sectionValue: string) { return `/pro/settings/${areaValue}/${sectionValue}` }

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
    <div class="space-y-5">
      <div class="flex flex-col gap-3 border-b border-default pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="text-sm font-semibold text-highlighted">Settings</p>
          <p class="mt-1 text-sm text-muted">Manage owner and business settings separately.</p>
        </div>
        <div class="inline-flex w-full rounded-lg border border-default bg-muted/20 p-1 sm:w-auto">
          <UButton :to="to('owner', 'profile')" label="Owner" icon="i-lucide-user-round" size="sm" :color="area === 'owner' ? 'primary' : 'neutral'" :variant="area === 'owner' ? 'soft' : 'ghost'" class="flex-1 sm:flex-none" />
          <UButton :to="to('business', 'profile')" label="Business" icon="i-lucide-building-2" size="sm" :color="area === 'business' ? 'primary' : 'neutral'" :variant="area === 'business' ? 'soft' : 'ghost'" class="flex-1 sm:flex-none" />
        </div>
      </div>

      <div class="grid gap-5 md:grid-cols-[14rem_minmax(0,1fr)]">
        <aside class="hidden space-y-2 border-default md:block md:border-r md:pr-4" aria-label="Settings sections">
          <h3 class="mb-2 px-2 text-xs font-semibold text-muted">{{ area === 'business' ? 'Business' : 'Owner' }}</h3>
          <nav class="space-y-1">
            <UButton
              v-for="item in navItems"
              :key="item.value"
              :to="to(area, item.value)"
              :label="item.label"
              :icon="item.icon"
              color="neutral"
              :variant="section === item.value ? 'soft' : 'ghost'"
              class="w-full justify-start"
            />
          </nav>
        </aside>

        <div class="min-w-0 space-y-6">
          <div class="flex gap-2 overflow-x-auto md:hidden">
            <UButton v-for="item in navItems" :key="item.value" :to="to(area, item.value)" :label="item.label" :icon="item.icon" size="xs" :color="section === item.value ? 'primary' : 'neutral'" :variant="section === item.value ? 'soft' : 'ghost'" />
          </div>

          <div v-if="pending && !profileData" class="space-y-3">
            <USkeleton class="h-24 w-full" />
            <USkeleton class="h-40 w-full" />
          </div>

          <!-- OWNER -->
          <template v-else-if="area === 'owner'">
            <div v-if="section === 'profile'" class="space-y-6">
              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <div class="flex items-center gap-2"><UIcon name="i-lucide-user-round" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Owner profile</h3></div>
                <p class="mt-2 text-sm text-muted">Personal account details for the business owner.</p>
                <dl class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div class="rounded-md border border-default p-4"><dt class="text-xs text-muted">Name</dt><dd class="mt-1 text-sm font-medium text-highlighted">{{ owner?.name || '—' }}</dd></div>
                  <div class="rounded-md border border-default p-4"><dt class="text-xs text-muted">Email</dt><dd class="mt-1 break-all text-sm font-medium text-highlighted">{{ owner?.email || '—' }}</dd></div>
                  <div class="rounded-md border border-default p-4"><dt class="text-xs text-muted">Phone</dt><dd class="mt-1 text-sm font-medium text-highlighted">{{ owner?.phone || '—' }}</dd></div>
                  <div class="rounded-md border border-default p-4"><dt class="text-xs text-muted">Role</dt><dd class="mt-1 text-sm font-medium text-highlighted">Service provider (owner)</dd></div>
                </dl>
              </div>
            </div>

            <div v-else-if="section === 'notifications'" class="rounded-xl border border-default bg-default p-5 sm:p-6">
              <div class="flex items-center gap-2"><UIcon name="i-lucide-bell-ring" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Owner notifications</h3></div>
              <p class="mt-2 text-sm text-muted">Personal alerts about account activity, messages, and quotes.</p>
            </div>

            <div v-else-if="section === 'security'" class="rounded-xl border border-default bg-default p-5 sm:p-6">
              <div class="flex items-center gap-2"><UIcon name="i-lucide-shield-check" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Owner security</h3></div>
              <p class="mt-2 text-sm text-muted">Manage your personal login and session.</p>
              <div class="mt-4"><UButton label="Log out" icon="i-lucide-log-out" color="error" variant="soft" @click="logout" /></div>
            </div>

            <div v-else class="rounded-xl border border-default bg-default p-5 sm:p-6">
              <div class="flex items-center gap-2"><UIcon name="i-lucide-life-buoy" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Owner support</h3></div>
              <p class="mt-2 text-sm text-muted">Need help with your account?</p>
              <div class="mt-4"><UButton to="/contact" label="Contact support" icon="i-lucide-message-circle" color="neutral" variant="outline" /></div>
            </div>
          </template>

          <!-- BUSINESS -->
          <template v-else>
            <div v-if="section === 'profile'" class="space-y-6">
              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <div class="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <button type="button" class="group relative shrink-0 self-start rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label="Change business logo" @click="logoInput?.click()">
                    <UAvatar :src="business?.logo || undefined" :alt="business?.businessName || 'Business logo'" class="size-24 rounded-xl text-2xl ring-1 ring-default" />
                    <span class="absolute inset-0 flex items-center justify-center rounded-xl bg-black/35 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"><UIcon name="i-lucide-camera" class="size-5" /></span>
                  </button>
                  <div>
                    <p class="text-base font-semibold text-highlighted">{{ business?.businessName || 'Business profile' }}</p>
                    <p class="mt-1 text-sm text-muted">Business logo represents your business (not a personal profile picture).</p>
                    <div class="mt-3"><UButton label="Change logo" icon="i-lucide-upload" color="neutral" variant="outline" size="sm" :loading="logoSaving" @click="logoInput?.click()" /></div>
                    <input ref="logoInput" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="onLogoChange">
                  </div>
                </div>
              </div>

              <DashboardProBusinessProfileForm mode="settings" />
            </div>

            <div v-else-if="section === 'notifications'" class="rounded-xl border border-default bg-default p-5 sm:p-6">
              <div class="flex items-center gap-2"><UIcon name="i-lucide-bell-ring" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Business notifications</h3></div>
              <p class="mt-2 text-sm text-muted">Get notified about new matching jobs, quote updates, and customer messages for this business.</p>
            </div>

            <div v-else-if="section === 'security'" class="rounded-xl border border-default bg-default p-5 sm:p-6">
              <div class="flex items-center gap-2"><UIcon name="i-lucide-shield-check" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Business verification & security</h3></div>
              <p class="mt-2 text-sm text-muted">Manage business verification, licenses, and insurance details. (Coming soon.)</p>
            </div>

            <div v-else class="rounded-xl border border-default bg-default p-5 sm:p-6">
              <div class="flex items-center gap-2"><UIcon name="i-lucide-life-buoy" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Business support</h3></div>
              <p class="mt-2 text-sm text-muted">Need help with leads, quotes, or your business profile?</p>
              <div class="mt-4"><UButton to="/contact" label="Contact support" icon="i-lucide-message-circle" color="neutral" variant="outline" /></div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </UCard>
</template>
