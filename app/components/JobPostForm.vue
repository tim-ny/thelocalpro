<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'
import type { DashboardResponse } from '../../shared/types/dashboard'

const props = withDefaults(defineProps<{ compact?: boolean }>(), { compact: false })
const emit = defineEmits<{ posted: []; verify: [] }>()

const PENDING_JOB_KEY = 'localpro.pendingJob'

interface JobState {
  title: string
  category: string
  specialization: string
  description: string
  location: string
  budgetMin: string
  budgetMax: string
  preferredTiming: string
  agreeToTerms: boolean
}

interface CategoryOption {
  id: number
  name: string
  slug: string
  services: Array<{ id: number; name: string; slug: string }>
}
interface LocationOption {
  id: number
  name: string
}

function emptyState(): JobState {
  return { title: '', category: '', specialization: '', description: '', location: '', budgetMin: '', budgetMax: '', preferredTiming: '', agreeToTerms: false }
}

const route = useRoute()
const requestedBusinessIdFromQuery = computed(() => {
  const raw = Number(route.query.requestedBusinessId)
  return Number.isInteger(raw) && raw > 0 ? raw : null
})
const requestedBusinessId = ref<number | null>(requestedBusinessIdFromQuery.value)
watch(requestedBusinessIdFromQuery, (v) => { if (v) requestedBusinessId.value = v }, { immediate: true })
const requestedProName = computed(() => String(route.query.proName || '').trim() || null)

const state = reactive<JobState>(emptyState())
const submitting = ref(false)
const notice = ref<{ title: string; description: string; color: 'success' | 'error' | 'neutral' } | null>(null)
const verification = reactive({ emailVerified: false, phoneVerified: false, phone: '', checked: false })
const selectedFiles = ref<File[]>([])

const { loggedIn } = useUserSession()

const { data: categoriesData } = await useFetch<{ categories: CategoryOption[] }>('/api/work-categories', { default: () => ({ categories: [] }) })
const { data: locationsData } = await useFetch<{ locations: LocationOption[] }>('/api/locations', { query: { limit: 200 }, default: () => ({ locations: [] }) })

const categoryOptions = computed(() => (categoriesData.value?.categories ?? []).map(item => ({ label: item.name, value: item.slug })))
const selectedCategory = computed(() => (categoriesData.value?.categories ?? []).find(item => item.slug === state.category) || null)
const specializationOptions = computed(() => (selectedCategory.value?.services ?? []).map(service => ({ label: service.name, value: service.slug })))
const locationOptions = computed(() => (locationsData.value?.locations ?? []).map(loc => ({ label: loc.name, value: loc.name })))

const timingOptions = [
  { label: 'As soon as possible', value: 'asap' },
  { label: 'Within 1 week', value: '1-week' },
  { label: 'Within 1 month', value: '1-month' },
  { label: 'Just getting quotes', value: 'quotes' },
  { label: 'Flexible', value: 'flexible' },
]

const contactsVerified = computed(() => verification.emailVerified && verification.phoneVerified)
const guest = computed(() => !loggedIn.value)
const cardUi = computed(() => props.compact
  ? { root: 'bg-transparent ring-0', body: 'p-0' }
  : { body: 'p-5 sm:p-6' })
const submitLabel = computed(() => {
  if (guest.value) return 'Continue + create account'
  return props.compact ? 'Post job' : 'Post job + get quotes'
})

watch(() => route.query.category, (v) => {
  if (typeof v === 'string' && v && !state.category) state.category = v
}, { immediate: true })

watch(() => state.category, () => {
  state.specialization = ''
})

function validate(formState: Partial<JobState>): FormError[] {
  const errors: FormError[] = []
  if (!formState.title?.trim() || formState.title.trim().length < 3) errors.push({ name: 'title', message: 'Add a short title.' })
  if (!formState.category) errors.push({ name: 'category', message: 'Choose a category.' })
  if (!formState.specialization) errors.push({ name: 'specialization', message: 'Choose a specialization.' })
  if (!formState.description?.trim() || formState.description.trim().length < 20) errors.push({ name: 'description', message: 'Describe the work in at least 20 characters.' })
  if (!formState.location?.trim()) errors.push({ name: 'location', message: 'Choose a location from the list.' })
  const moneyPattern = /^\d+(\.\d{1,2})?$/
  if (formState.budgetMin?.trim() && (!moneyPattern.test(formState.budgetMin.trim()) || Number(formState.budgetMin) < 0)) errors.push({ name: 'budgetMin', message: 'Enter a valid amount (numbers only).' })
  if (formState.budgetMax?.trim() && (!moneyPattern.test(formState.budgetMax.trim()) || Number(formState.budgetMax) < 0)) errors.push({ name: 'budgetMax', message: 'Enter a valid amount (numbers only).' })
  if (formState.budgetMin?.trim() && formState.budgetMax?.trim() && moneyPattern.test(formState.budgetMin.trim()) && moneyPattern.test(formState.budgetMax.trim()) && Number(formState.budgetMin) > Number(formState.budgetMax)) errors.push({ name: 'budgetMax', message: 'Maximum budget must be higher.' })
  if (!formState.agreeToTerms) errors.push({ name: 'agreeToTerms', message: 'Agree to the terms to post your job.' })
  return errors
}

function getFetchErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const e = error as { statusMessage?: string; data?: { statusMessage?: string }; message?: string }
    return e.data?.statusMessage || e.statusMessage || e.message || fallback
  }
  return fallback
}

function dollarsToCents(value: string): number | undefined {
  if (!value.trim()) return undefined
  const amount = Number(value)
  return Number.isFinite(amount) ? Math.round(amount * 100) : undefined
}

function snapshot(formState: JobState | Partial<JobState>): Partial<JobState> & { requestedBusinessId?: number | null } {
  return {
    title: formState.title ?? '',
    category: formState.category ?? '',
    specialization: formState.specialization ?? '',
    description: formState.description ?? '',
    location: formState.location ?? '',
    budgetMin: formState.budgetMin ?? '',
    budgetMax: formState.budgetMax ?? '',
    preferredTiming: formState.preferredTiming ?? '',
    agreeToTerms: formState.agreeToTerms ?? false,
    requestedBusinessId: requestedBusinessId.value,
  }
}

function savePendingJob(formState: JobState | Partial<JobState>) {
  sessionStorage.setItem(PENDING_JOB_KEY, JSON.stringify(snapshot(formState)))
}

const MAX_ATTACHMENTS = 5
const MAX_TOTAL_BYTES = 5 * 1024 * 1024

function onFilesChange(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  const allowed = files.filter((file) => file.type.startsWith('image/'))

  if (files.length !== allowed.length) {
    notice.value = { title: 'Images only', description: 'Only image attachments are supported right now.', color: 'error' }
  }

  const withinCount = allowed.slice(0, MAX_ATTACHMENTS)
  if (allowed.length > MAX_ATTACHMENTS) {
    notice.value = { title: 'Too many attachments', description: 'You can upload up to 5 images per post.', color: 'error' }
  }

  let total = 0
  const withinSize: File[] = []
  for (const file of withinCount) {
    total += file.size
    if (total > MAX_TOTAL_BYTES) {
      notice.value = { title: 'Attachments too large', description: 'Total attachment size must be 5 MB or less per post.', color: 'error' }
      break
    }
    withinSize.push(file)
  }

  selectedFiles.value = withinSize
  if (withinSize.length && withinSize.length === allowed.length && total <= MAX_TOTAL_BYTES && allowed.length <= MAX_ATTACHMENTS) {
    notice.value = null
  }
  if (!withinSize.length) {
    // keep notice if it explains why selection was rejected
  }
  input.value = ''
}

async function uploadSelectedFiles() {
  if (!selectedFiles.value.length) return []
  const totalBytes = selectedFiles.value.reduce((sum, file) => sum + file.size, 0)
  if (selectedFiles.value.length > MAX_ATTACHMENTS) throw new Error('You can upload up to 5 images per post.')
  if (totalBytes > MAX_TOTAL_BYTES) throw new Error('Total attachment size must be 5 MB or less per post.')

  const body = new FormData()
  for (const file of selectedFiles.value) body.append('files', file)

  const result = await $fetch<{ files: Array<{ name: string; url: string; mimeType: string; size: number }> }>('/api/uploads', {
    method: 'POST',
    body,
  })
  return result.files
}

function restorePendingJob() {
  try {
    const raw = sessionStorage.getItem(PENDING_JOB_KEY)
    if (!raw) return
    const pending = JSON.parse(raw) as Partial<JobState> & { requestedBusinessId?: number | null }
    Object.assign(state, snapshot(pending))
    if (!requestedBusinessId.value && pending.requestedBusinessId) requestedBusinessId.value = pending.requestedBusinessId
  }
  catch { sessionStorage.removeItem(PENDING_JOB_KEY) }
}

async function refreshVerification() {
  if (!loggedIn.value) return
  try {
    const data = await $fetch<DashboardResponse>('/api/dashboard')
    verification.emailVerified = data.profile.emailVerified
    verification.phoneVerified = data.profile.phoneVerified
    verification.phone = data.profile.phone || ''
    verification.checked = true
  }
  catch { verification.checked = true }
}

async function onSubmit(event: FormSubmitEvent<JobState>) {
  const formState = event.data ?? state
  submitting.value = true
  notice.value = null

  try {
    if (!loggedIn.value) {
      savePendingJob(formState)
      await navigateTo({ path: '/register', query: { intent: 'post-job', redirectTo: '/post-job' } })
      return
    }

    await refreshVerification()
    if (!contactsVerified.value) {
      notice.value = { title: 'Verify your contact details', description: 'Verify email + phone before posting. No job has been created.', color: 'error' }
      return
    }

    const attachments = await uploadSelectedFiles()

    await $fetch('/api/jobs', {
      method: 'POST',
      body: {
        title: formState.title.trim(),
        category: formState.category,
        specialization: formState.specialization,
        description: formState.description.trim(),
        location: formState.location.trim(),
        budgetMin: dollarsToCents(formState.budgetMin),
        budgetMax: dollarsToCents(formState.budgetMax),
        preferredTiming: formState.preferredTiming || undefined,
        requestedBusinessId: requestedBusinessId.value || undefined,
        attachments,
      },
    })

    sessionStorage.removeItem(PENDING_JOB_KEY)
    Object.assign(state, emptyState())
    selectedFiles.value = []
    notice.value = { title: 'Job posted successfully', description: 'Your job is live. We’re matching it with eligible local pros now.', color: 'success' }
    emit('posted')
  }
  catch (error) {
    const statusCode = typeof error === 'object' && error !== null && 'statusCode' in error ? Number((error as { statusCode?: number }).statusCode) : 0
    if (statusCode === 428) await refreshVerification()
    notice.value = { title: 'Couldn’t post your job', description: getFetchErrorMessage(error, 'Please check your details + try again.'), color: 'error' }
  }
  finally { submitting.value = false }
}

async function goToLoginWithPendingJob() {
  savePendingJob(state)
  await navigateTo({ path: '/login', query: { redirectTo: '/post-job', intent: 'post-job' } })
}

onMounted(async () => { restorePendingJob(); await refreshVerification() })
</script>

<template>
  <div>
    <UCard v-if="!props.compact && guest" variant="subtle">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="font-semibold text-highlighted">Start with your project</h2>
          <p class="mt-1 text-sm text-muted">Job details first. Create a customer account or log in afterward; no account is needed to draft.</p>
        </div>
        <div class="flex gap-2"><UButton type="button" label="Log in" color="neutral" variant="outline" @click="goToLoginWithPendingJob" /></div>
      </div>
    </UCard>

    <UCard :class="!props.compact && guest ? 'mt-6' : ''" :ui="cardUi">
      <UAlert
        v-if="requestedBusinessId"
        class="mb-5"
        color="primary"
        variant="subtle"
        title="Direct quote request"
        :description="requestedProName ? `This job will be sent directly to ${requestedProName}. Only this pro will receive your request.` : 'This job will be sent directly to the selected pro. Only this pro will receive your request.'"
        icon="i-lucide-user-check"
      />
      <UForm novalidate :class="props.compact ? 'space-y-4' : 'space-y-5'" :state="state" :validate="validate" @submit="onSubmit">
        <UFormField name="title" label="Job title" required>
          <UInput v-model="state.title" name="title" placeholder="e.g. Replace kitchen faucet + check shut-off valves" class="w-full" />
        </UFormField>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <UFormField name="category" label="Category" required>
            <USelect id="category" v-model="state.category" class="w-full" :ui="{ placeholder: 'truncate text-muted' }" name="category" placeholder="Choose a category" :items="categoryOptions" value-key="value" />
          </UFormField>
          <UFormField name="specialization" label="Specialization" required :help="!state.category ? 'Choose a category first.' : undefined">
            <USelect
              id="specialization"
              v-model="state.specialization"
              class="w-full"
              :ui="{ placeholder: 'truncate text-muted' }"
              name="specialization"
              placeholder="Choose a specialization"
              :items="specializationOptions"
              value-key="value"
              :disabled="!state.category"
            />
          </UFormField>
        </div>

        <UFormField name="preferredTiming" label="Preferred timing">
          <USelect id="preferred-timing" v-model="state.preferredTiming" class="w-full" :ui="{ placeholder: 'truncate text-muted' }" name="preferredTiming" placeholder="Choose timing" :items="timingOptions" value-key="value" />
        </UFormField>

        <UFormField name="description" label="What needs doing?" help="Include measurements, symptoms, materials, access needs, desired outcome." required>
          <UTextarea v-model="state.description" name="description" class="w-full" :rows="props.compact ? 4 : 6" placeholder="Describe the work clearly so pros can quote accurately." />
        </UFormField>

        <UFormField name="photos" label="Photos" hint="Optional" help="Add up to 5 images. Total size up to 5 MB per post. Clear photos help pros quote accurately.">
          <UInput type="file" name="photos" accept="image/*" multiple class="w-full" @change="onFilesChange" />
          <p v-if="selectedFiles.length" class="mt-2 text-xs text-muted">{{ selectedFiles.length }} file{{ selectedFiles.length === 1 ? '' : 's' }} selected: {{ selectedFiles.map((file) => file.name).join(', ') }}</p>
        </UFormField>

        <UFormField name="location" label="Location" help="Pick from available locations for accurate local matching." required>
          <USelectMenu
            v-model="state.location"
            :items="locationOptions"
            value-key="value"
            label-key="label"
            searchable
            searchable-placeholder="Search locations..."
            placeholder="Choose a location"
            icon="i-lucide-map-pin"
            class="w-full"
          />
        </UFormField>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <UFormField name="budgetMin" label="Minimum budget" hint="Optional">
            <UInput v-model="state.budgetMin" name="budgetMin" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 200" pattern="^\d+(\.\d{1,2})?$" class="w-full" />
          </UFormField>
          <UFormField name="budgetMax" label="Maximum budget" hint="Optional">
            <UInput v-model="state.budgetMax" name="budgetMax" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 600" pattern="^\d+(\.\d{1,2})?$" class="w-full" />
          </UFormField>
        </div>

        <UFormField name="agreeToTerms" required>
          <UCheckbox v-model="state.agreeToTerms" name="agreeToTerms" required>
            <template #label>Agree to TheLocalPro’s <NuxtLink to="/terms" class="underline">Terms</NuxtLink> + community standards.</template>
          </UCheckbox>
        </UFormField>

        <!-- Full page keeps the inline verification tools; the compact modal links out instead. -->
        <DashboardVerificationPanel v-if="!props.compact && loggedIn && !contactsVerified" :email-verified="verification.emailVerified" :phone-verified="verification.phoneVerified" :phone="verification.phone" @refreshed="refreshVerification" />
        <UAlert v-else-if="props.compact && loggedIn && !contactsVerified" title="Verify your contact details" description="Email + phone verification is required before posting." icon="i-lucide-shield-alert" color="warning" variant="subtle">
          <template #actions><UButton label="Verify" size="sm" @click="savePendingJob(state); emit('verify')" /></template>
        </UAlert>

        <UAlert v-if="!props.compact && loggedIn && contactsVerified" title="Contact details verified" description="Email + phone are verified. You can post your job." icon="i-lucide-shield-check" variant="subtle" />

        <UButton type="submit" block :size="props.compact ? 'md' : 'lg'" :label="submitLabel" icon="i-lucide-arrow-right" :loading="submitting" :disabled="submitting" :ui="{ trailingIcon: 'ms-0' }" />
      </UForm>
      <div aria-live="polite">
        <UAlert v-if="notice" :title="notice.title" :description="notice.description" :color="notice.color" variant="subtle" class="mt-5" />
      </div>
    </UCard>
  </div>
</template>
