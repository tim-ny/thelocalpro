<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'
import { categories } from '../../data/landing'

definePageMeta({ middleware: 'pro-auth' })
useSeoMeta({ title: 'Pro onboarding', robots: 'noindex, follow' })

const { data, pending } = await useFetch('/api/pro/profile')

const industryOptions = [...categories.map((c) => ({ label: c.name, value: c.slug })), { label: 'Other', value: 'other' }]

const state = reactive({
  businessName: '',
  industry: '',
  description: '',
  location: '',
  serviceArea: '',
  specializationsText: '',
  yearsInBusiness: undefined as number | undefined,
  website: '',
  ownerName: '',
  ownerEmail: '',
  ownerPhone: '',
  licenseNumber: '',
  insuranceProvider: '',
})

watch(data, (value) => {
  if (!value) return
  if (!state.ownerName) state.ownerName = value.profile?.ownerName || value.user?.name || ''
  if (!state.ownerEmail) state.ownerEmail = value.profile?.ownerEmail || value.user?.email || ''
  if (!state.ownerPhone) state.ownerPhone = value.profile?.ownerPhone || value.user?.phone || ''
  if (value.profile) {
    state.businessName = state.businessName || value.profile.businessName || ''
    state.industry = state.industry || value.profile.industry || ''
    state.description = state.description || value.profile.description || ''
    state.location = state.location || value.profile.location || ''
    state.serviceArea = state.serviceArea || value.profile.serviceArea || ''
    state.specializationsText = state.specializationsText || ((value.profile.specializations as string[]) || []).join(', ')
    state.yearsInBusiness = state.yearsInBusiness ?? (value.profile.yearsInBusiness ?? undefined)
    state.website = state.website || value.profile.website || ''
    state.licenseNumber = state.licenseNumber || value.profile.licenseNumber || ''
    state.insuranceProvider = state.insuranceProvider || value.profile.insuranceProvider || ''
  }
}, { immediate: true })

const submitting = ref(false)
const notice = ref<{ color: 'success' | 'error'; title: string; description?: string } | null>(null)

function validate(s: Partial<typeof state>): FormError[] {
  const errors: FormError[] = []
  if (!s.businessName?.trim()) errors.push({ name: 'businessName', message: 'Business name is required.' })
  if (!s.industry?.trim()) errors.push({ name: 'industry', message: 'Select an industry.' })
  if (!s.location?.trim()) errors.push({ name: 'location', message: 'Location is required.' })
  const specs = (s.specializationsText || '').split(',').map(v => v.trim()).filter(Boolean)
  if (!specs.length) errors.push({ name: 'specializationsText', message: 'Add at least one specialization.' })
  if (!s.ownerName?.trim()) errors.push({ name: 'ownerName', message: 'Owner/contact name is required.' })
  if (!s.ownerEmail?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.ownerEmail)) errors.push({ name: 'ownerEmail', message: 'Valid owner email is required.' })
  if (!s.ownerPhone?.trim()) errors.push({ name: 'ownerPhone', message: 'Owner phone is required.' })
  return errors
}

async function onSubmit(_event: FormSubmitEvent<typeof state>) {
  submitting.value = true
  notice.value = null
  try {
    const specializations = state.specializationsText.split(',').map(v => v.trim()).filter(Boolean)
    await $fetch('/api/pro/onboarding', {
      method: 'POST',
      body: {
        ...state,
        yearsInBusiness: state.yearsInBusiness ? Number(state.yearsInBusiness) : undefined,
        specializations,
      },
    })
    await navigateTo('/pro')
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string }; message?: string }
    notice.value = { color: 'error', title: 'Could not save onboarding', description: err.data?.statusMessage || err.message || 'Please try again.' }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UContainer class="py-8 sm:py-12">
    <div class="mx-auto max-w-4xl">
      <div class="mb-8">
        <p class="text-sm font-medium text-primary">Service provider onboarding</p>
        <h1 class="mt-2 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">Set up your business profile</h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">First-time onboarding is free. Add your business and contact details so customers can trust and find your services.</p>
      </div>

      <UCard v-if="pending"><USkeleton class="h-64 w-full" /></UCard>

      <UForm v-else :state="state" :validate="validate" class="space-y-6" @submit="onSubmit">
        <UCard variant="outline">
          <template #header>
            <div class="flex items-center gap-2"><UIcon name="i-lucide-building-2" class="size-4 text-primary" /><h2 class="font-semibold text-highlighted">Business details</h2></div>
          </template>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField label="Business name" name="businessName" required class="sm:col-span-2">
              <UInput v-model="state.businessName" icon="i-lucide-building-2" placeholder="Acme Plumbing Services" class="w-full" />
            </UFormField>
            <UFormField label="Industry" name="industry" required>
              <USelect v-model="state.industry" :items="industryOptions" value-key="value" label-key="label" placeholder="Select industry" class="w-full" />
            </UFormField>
            <UFormField label="Years in business" name="yearsInBusiness">
              <UInput v-model="state.yearsInBusiness" type="number" min="0" max="100" icon="i-lucide-calendar" placeholder="5" class="w-full" />
            </UFormField>
            <UFormField label="Location" name="location" required>
              <UInput v-model="state.location" icon="i-lucide-map-pin" placeholder="City or area" class="w-full" />
            </UFormField>
            <UFormField label="Service area" name="serviceArea">
              <UInput v-model="state.serviceArea" icon="i-lucide-map" placeholder="Areas you serve" class="w-full" />
            </UFormField>
            <UFormField label="Specializations" name="specializationsText" required help="Comma-separated (e.g. leak repair, drain cleaning, water heaters)" class="sm:col-span-2">
              <UInput v-model="state.specializationsText" icon="i-lucide-wrench" placeholder="Leak repair, drain cleaning, installations" class="w-full" />
            </UFormField>
            <UFormField label="Website" name="website" class="sm:col-span-2">
              <UInput v-model="state.website" icon="i-lucide-globe" placeholder="https://yourbusiness.com" class="w-full" />
            </UFormField>
            <UFormField label="Business description" name="description" class="sm:col-span-2">
              <UTextarea v-model="state.description" :rows="4" placeholder="Tell customers what you do, your experience, and what makes your service reliable." class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <UCard variant="outline">
          <template #header>
            <div class="flex items-center gap-2"><UIcon name="i-lucide-user-round" class="size-4 text-primary" /><h2 class="font-semibold text-highlighted">Owner / contact details</h2></div>
          </template>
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

        <UCard variant="outline">
          <template #header>
            <div class="flex items-center gap-2"><UIcon name="i-lucide-shield-check" class="size-4 text-primary" /><h2 class="font-semibold text-highlighted">Verification details (optional)</h2></div>
          </template>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField label="License number" name="licenseNumber">
              <UInput v-model="state.licenseNumber" icon="i-lucide-file-badge" placeholder="License / registration number" class="w-full" />
            </UFormField>
            <UFormField label="Insurance provider" name="insuranceProvider">
              <UInput v-model="state.insuranceProvider" icon="i-lucide-shield" placeholder="Insurance provider" class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <UAlert v-if="notice" :color="notice.color" variant="subtle" :title="notice.title" :description="notice.description" />

        <div class="flex items-center justify-end gap-3">
          <UButton to="/pro" label="Cancel" color="neutral" variant="ghost" />
          <UButton type="submit" label="Complete onboarding" icon="i-lucide-check" :loading="submitting" color="primary" />
        </div>
      </UForm>
    </div>
  </UContainer>
</template>
