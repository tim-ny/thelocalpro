<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

const props = withDefaults(defineProps<{ mode?: 'onboarding' | 'settings' }>(), { mode: 'onboarding' })

type LocationOption = { id: number; name: string; town?: string | null; region?: string | null; postcode?: string | null; latitude?: string; longitude?: string }
type ServiceOption = { id: number; name: string }
type CategoryOption = { id: number; name: string; services: ServiceOption[] }

const { data, pending } = await useFetch('/api/pro/profile')
const { data: catData } = await useFetch<{ categories: CategoryOption[] }>('/api/work-categories')

const state = reactive({
  businessName: '',
  categoryId: undefined as number | undefined,
  description: '',
  locationId: undefined as number | undefined,
  serviceAreaLocationIds: [] as number[],
  serviceRadiusKm: 5,
  serviceIds: [] as number[],
  website: '',
  ownerName: '',
  ownerEmail: '',
  ownerPhone: '',
})

const categoryOptions = computed(() => catData.value?.categories ?? [])
const selectedCategory = computed(() => categoryOptions.value.find(c => c.id === state.categoryId))
const serviceOptions = computed(() => selectedCategory.value?.services ?? [])

const locationQuery = ref('')
const areaQuery = ref('')
const debouncedLocationQuery = ref('')
const debouncedAreaQuery = ref('')
let locationTimer: ReturnType<typeof setTimeout> | undefined
let areaTimer: ReturnType<typeof setTimeout> | undefined
watch(locationQuery, (v) => { clearTimeout(locationTimer); locationTimer = setTimeout(() => { debouncedLocationQuery.value = v.trim() }, 300) })
watch(areaQuery, (v) => { clearTimeout(areaTimer); areaTimer = setTimeout(() => { debouncedAreaQuery.value = v.trim() }, 300) })

const { data: locationResults } = await useAsyncData(
  'pro-location-options',
  () => $fetch<{ locations: LocationOption[] }>('/api/locations', { query: { q: debouncedLocationQuery.value || undefined, limit: 10 } }),
  { watch: [debouncedLocationQuery], default: () => ({ locations: [] }) },
)
const { data: areaResults } = await useAsyncData(
  'pro-area-options',
  () => $fetch<{ locations: LocationOption[] }>('/api/locations', { query: { q: debouncedAreaQuery.value || undefined, limit: 10 } }),
  { watch: [debouncedAreaQuery], default: () => ({ locations: [] }) },
)
const locationOptions = computed(() => locationResults.value?.locations ?? [])
const areaOptions = computed(() => areaResults.value?.locations ?? [])

const selectedLocation = ref<LocationOption | undefined>(undefined)
const selectedAreas = ref<LocationOption[]>([])
const locating = ref(false)

watch(data, (value) => {
  if (!value) return
  if (!state.ownerName) state.ownerName = value.profile?.ownerName || value.user?.name || ''
  if (!state.ownerEmail) state.ownerEmail = value.profile?.ownerEmail || value.user?.email || ''
  if (!state.ownerPhone) state.ownerPhone = value.profile?.ownerPhone || value.user?.phone || ''
  const p = value.profile as any
  if (p) {
    state.businessName = state.businessName || p.businessName || ''
    state.categoryId = state.categoryId ?? p.categoryId ?? undefined
    state.description = state.description || p.description || ''
    state.locationId = state.locationId ?? p.locationId ?? undefined
    state.serviceAreaLocationIds = state.serviceAreaLocationIds.length ? state.serviceAreaLocationIds : (p.serviceAreaLocationIds || [])
    state.serviceIds = state.serviceIds.length ? state.serviceIds : (p.serviceIds || [])
    state.website = state.website || p.website || ''
    if (p.location && !selectedLocation.value) selectedLocation.value = { id: p.locationId, name: p.location }
    if (p.serviceRadiusKm) state.serviceRadiusKm = p.serviceRadiusKm
    if (Array.isArray(p.serviceAreas) && !selectedAreas.value.length) selectedAreas.value = p.serviceAreas
  }
}, { immediate: true })

watch(selectedLocation, (v) => { state.locationId = v?.id })
watch(selectedAreas, (v) => { state.serviceAreaLocationIds = v.map(x => x.id).slice(0, 15) }, { deep: true })
watch(() => state.categoryId, () => { state.serviceIds = state.serviceIds.filter(id => serviceOptions.value.some(s => s.id === id)) })

const submitting = ref(false)
const notice = ref<{ color: 'success' | 'error'; title: string; description?: string } | null>(null)

function validate(s: any): FormError[] {
  const errors: FormError[] = []
  if (!s.businessName?.trim()) errors.push({ name: 'businessName', message: 'Business name is required.' })
  if (!s.categoryId) errors.push({ name: 'categoryId', message: 'Select a work category.' })
  if (!s.locationId) errors.push({ name: 'locationId', message: 'Select a business location.' })
  if (!s.serviceIds?.length) errors.push({ name: 'serviceIds', message: 'Select at least one specialization.' })
  if ((s.serviceIds?.length || 0) > 10) errors.push({ name: 'serviceIds', message: 'Select up to 10 specializations.' })
  if ((s.serviceAreaLocationIds?.length || 0) > 15) errors.push({ name: 'serviceAreaLocationIds', message: 'Select up to 15 service areas.' })
  if (!s.ownerName?.trim()) errors.push({ name: 'ownerName', message: 'Contact name is required.' })
  if (!s.ownerEmail?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.ownerEmail)) errors.push({ name: 'ownerEmail', message: 'Valid contact email is required.' })
  if (!s.ownerPhone?.trim()) errors.push({ name: 'ownerPhone', message: 'Contact phone is required.' })
  return errors
}

async function detectLocation() {
  if (!navigator.geolocation) return
  locating.value = true
  navigator.geolocation.getCurrentPosition(async (pos) => {
    try {
      const res = await $fetch<{ locations: LocationOption[] }>('/api/locations', { query: { lat: pos.coords.latitude, lng: pos.coords.longitude, limit: 1 } })
      if (res.locations[0]) { selectedLocation.value = res.locations[0]; locationQuery.value = res.locations[0].name; debouncedLocationQuery.value = res.locations[0].name }
    } finally { locating.value = false }
  }, () => { locating.value = false }, { enableHighAccuracy: false, timeout: 10000 })
}

async function onSubmit(_event: FormSubmitEvent<typeof state>) {
  submitting.value = true
  notice.value = null
  try {
    await $fetch('/api/pro/onboarding', { method: 'POST', body: { ...state } })
    if (props.mode === 'settings') {
      notice.value = { color: 'success', title: 'Business profile updated', description: 'Your changes have been saved.' }
      await refreshNuxtData('pro-dashboard')
      await refreshNuxtData('pro-profile-settings')
    } else {
      await navigateTo('/pro/jobs')
    }
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string }; message?: string }
    notice.value = { color: 'error', title: props.mode === 'settings' ? 'Could not save changes' : 'Could not save onboarding', description: err.data?.statusMessage || err.message || 'Please try again.' }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div>
      <div v-if="props.mode === 'onboarding'" class="mb-8">
        <p class="text-sm font-medium text-primary">Service provider onboarding</p>
        <h1 class="mt-2 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">Set up your business profile</h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">Just the essentials to get started. You can add verification and more details later in settings.</p>
      </div>

      <UCard v-if="pending"><USkeleton class="h-64 w-full" /></UCard>

      <UForm v-else :state="state" :validate="validate" class="space-y-6" @submit="onSubmit">
        <UCard variant="outline">
          <template #header><div class="flex items-center gap-2"><UIcon name="i-lucide-building-2" class="size-4 text-primary" /><h2 class="font-semibold text-highlighted">Business details</h2></div></template>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField label="Business name" name="businessName" required class="sm:col-span-2">
              <UInput v-model="state.businessName" icon="i-lucide-building-2" placeholder="Acme Plumbing Services" class="w-full" />
            </UFormField>
            <UFormField label="Website (optional)" name="website" class="sm:col-span-2">
              <UInput v-model="state.website" icon="i-lucide-globe" placeholder="https://yourbusiness.com" class="w-full" />
            </UFormField>
            <UFormField label="Business description" name="description" class="sm:col-span-2">
              <UTextarea v-model="state.description" :rows="4" placeholder="Tell customers what you do and what makes your service reliable." class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <UCard variant="outline">
          <template #header><div class="flex items-center gap-2"><UIcon name="i-lucide-wrench" class="size-4 text-primary" /><h2 class="font-semibold text-highlighted">Work category & specializations</h2></div></template>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField label="Work category" name="categoryId" required class="sm:col-span-2">
              <USelectMenu v-model="state.categoryId" :items="categoryOptions" value-key="id" label-key="name" placeholder="Select category" class="w-full" />
            </UFormField>
            <UFormField label="Specializations / services" name="serviceIds" required help="Pick up to 10 services you offer." class="sm:col-span-2">
              <USelectMenu v-model="state.serviceIds" :items="serviceOptions" value-key="id" label-key="name" multiple :disabled="!state.categoryId" placeholder="Select specializations" class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <UCard variant="outline">
          <template #header>
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-2"><UIcon name="i-lucide-map-pin" class="size-4 text-primary" /><h2 class="font-semibold text-highlighted">Location & service areas</h2></div>
              <UButton type="button" label="Use my location" icon="i-lucide-locate-fixed" color="neutral" variant="ghost" size="xs" :loading="locating" @click="detectLocation" />
            </div>
          </template>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField label="Business location" name="locationId" required class="sm:col-span-2">
              <UInputMenu v-model="selectedLocation" v-model:query="locationQuery" :items="locationOptions" label-key="name" ignore-filter placeholder="Search town, postcode, or area" icon="i-lucide-map-pin" class="w-full" />
            </UFormField>
            <UFormField label="Service areas" name="serviceAreaLocationIds" help="Select up to 15 locations you serve." class="sm:col-span-2">
              <UInputMenu v-model="selectedAreas" v-model:query="areaQuery" :items="areaOptions" label-key="name" ignore-filter multiple placeholder="Search and add service areas" icon="i-lucide-map" class="w-full" />
            </UFormField>

            <UFormField label="Job radius (km)" name="serviceRadiusKm" help="Default 5 km. Jobs within this radius from your business location are shown first." class="sm:col-span-2">
              <div class="space-y-3">
                <div class="flex items-center justify-between gap-3">
                  <input v-model.number="state.serviceRadiusKm" type="range" min="1" max="100" step="1" class="w-full accent-[var(--ui-primary)]">
                  <span class="w-14 text-right text-sm font-medium text-highlighted">{{ state.serviceRadiusKm }} km</span>
                </div>
                <DashboardServiceRadiusMap :lat="selectedLocation?.latitude ? Number(selectedLocation.latitude) : undefined" :lng="selectedLocation?.longitude ? Number(selectedLocation.longitude) : undefined" :radius-km="state.serviceRadiusKm || 5" :label="selectedLocation?.name" />
              </div>
            </UFormField>
          </div>
        </UCard>

        <UCard variant="outline">
          <template #header><div class="flex items-center gap-2"><UIcon name="i-lucide-user-round" class="size-4 text-primary" /><h2 class="font-semibold text-highlighted">Contact details</h2></div></template>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField label="Contact name" name="ownerName" required>
              <UInput v-model="state.ownerName" icon="i-lucide-user" placeholder="Full name" class="w-full" />
            </UFormField>
            <UFormField label="Contact phone" name="ownerPhone" required>
              <UInput v-model="state.ownerPhone" icon="i-lucide-phone" placeholder="+254..." class="w-full" />
            </UFormField>
            <UFormField label="Contact email" name="ownerEmail" required class="sm:col-span-2">
              <UInput v-model="state.ownerEmail" type="email" icon="i-lucide-mail" placeholder="owner@business.com" class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <UAlert v-if="notice" :color="notice.color" variant="subtle" :title="notice.title" :description="notice.description" />

        <div class="flex items-center justify-end gap-3">
          <UButton v-if="props.mode === 'onboarding'" to="/pro/jobs" label="Cancel" color="neutral" variant="ghost" />
          <UButton type="submit" :label="props.mode === 'settings' ? 'Save changes' : 'Complete onboarding'" icon="i-lucide-check" :loading="submitting" color="primary" />
        </div>
      </UForm>
  </div>
</template>
