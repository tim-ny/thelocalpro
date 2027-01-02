<script setup lang="ts">
type SettingsArea = 'owner' | 'business'
type OwnerSection = 'profile' | 'notifications' | 'security' | 'support'
type BusinessSection = 'profile' | 'notifications' | 'security' | 'support'

const route = useRoute()
const { clear, fetch: refreshSession } = useUserSession()

const area = computed<SettingsArea>(() => (String(route.params.area || 'owner') === 'business' ? 'business' : 'owner'))
const section = computed(() => String(route.params.section || 'profile'))

const requestFetch = useRequestFetch()
const { data: profileData, refresh, status } = useAsyncData('pro-profile-settings', () => requestFetch('/api/pro/profile'), { default: () => useNuxtData<any>('pro-profile-settings').data.value ?? null })
const pending = computed(() => status.value === 'pending')

const business = computed(() => (profileData.value as any)?.profile)
const owner = computed(() => (profileData.value as any)?.user)

const profileState = reactive({ name: '', phone: '' })
const savingProfile = ref(false)
const profileNotice = ref<{ color: 'success' | 'error'; title: string; description?: string } | null>(null)

const emailState = reactive({ email: '', password: '' })
const savingEmail = ref(false)
const emailNotice = ref<{ color: 'success' | 'error'; title: string; description?: string } | null>(null)

const phoneCode = ref<number[]>([])
const emailCode = ref<number[]>([])
const sendingCode = ref(false)
const sendingEmailCode = ref(false)
const verifyingEmailCode = ref(false)
const verifyingCode = ref(false)
const phoneNotice = ref<{ color: 'success' | 'error'; title: string; description?: string } | null>(null)
const resendingEmail = ref(false)

const { data: teamData, refresh: refreshTeam } = useAsyncData('pro-team', () => requestFetch('/api/pro/team'), { lazy: true, default: () => ({ members: [] }) })
const teamMembers = computed(() => (teamData.value as any)?.members || [])
const newWorker = reactive({ name: '', email: '', phone: '', canManageBusiness: false, canManageJobs: true, canMessage: true, canViewFinancials: false })
const addingWorker = ref(false)
const teamNotice = ref<{ color: 'success' | 'error'; title: string; description?: string } | null>(null)

const { data: publicBizData } = useAsyncData('pro-public-portfolio', async () => {
  const id = (profileData.value as any)?.profile?.id
  if (!id) return null
  return await $fetch<any>(`/api/businesses/${id}`).catch(() => null)
}, { watch: [() => (profileData.value as any)?.profile?.id], default: () => null })
const publicBiz = computed(() => (publicBizData.value as any)?.business || null)

async function addWorker() {
  addingWorker.value = true
  teamNotice.value = null
  try {
    await $fetch('/api/pro/team', { method: 'POST', body: { ...newWorker } })
    newWorker.name = ''; newWorker.email = ''; newWorker.phone = ''
    teamNotice.value = { color: 'success', title: 'Invite sent', description: 'The worker will receive an email invite to set their password and join this business.' }
    await refreshTeam()
  } catch (e: any) {
    teamNotice.value = { color: 'error', title: 'Could not add worker', description: e?.data?.statusMessage || e?.message || 'Please try again.' }
  } finally { addingWorker.value = false }
}

async function removeWorker(id: number) {
  try { await $fetch(`/api/pro/team/${id}`, { method: 'DELETE' }); await refreshTeam() } catch {}
}

const savingPassword = ref(false)
const passwordNotice = ref<{ color: 'success' | 'error'; title: string; description?: string } | null>(null)
const passwordState = reactive({ currentPassword: '', newPassword: '', confirmPassword: '' })

async function changePassword() {
  savingPassword.value = true
  passwordNotice.value = null
  try {
    await $fetch('/api/auth/change-password', { method: 'POST', body: { ...passwordState } })
    passwordState.currentPassword = ''
    passwordState.newPassword = ''
    passwordState.confirmPassword = ''
    passwordNotice.value = { color: 'success', title: 'Password updated', description: 'Your password has been changed.' }
  } catch (e: any) {
    passwordNotice.value = { color: 'error', title: 'Could not update password', description: e?.data?.statusMessage || e?.message || 'Please try again.' }
  } finally { savingPassword.value = false }
}

const notifPrefs = reactive({
  newJobsEmail: true,
  newJobsSms: false,
  quoteUpdatesEmail: true,
  quoteUpdatesSms: false,
  messagesEmail: true,
  messagesSms: false,
  remindersEmail: true,
  remindersSms: false,
  marketingEmail: false,
})

async function resendEmailVerification() {
  resendingEmail.value = true
  emailNotice.value = null
  try {
    const res = await $fetch<{ verified: boolean; dispatched?: boolean; alreadyVerified?: boolean }>('/api/auth/email/resend', { method: 'POST' })
    emailNotice.value = res.verified
      ? { color: 'success', title: 'Email already verified' }
      : { color: 'success', title: 'Verification email sent', description: 'Check your inbox for the verification link.' }
  } catch (e: any) {
    emailNotice.value = { color: 'error', title: 'Could not send verification email', description: e?.data?.statusMessage || e?.message || 'Please try again.' }
  } finally { resendingEmail.value = false }
}

watch(owner, (v: any) => {
  if (!v) return
  if (!profileState.name) profileState.name = v.name || ''
  if (!profileState.phone) profileState.phone = v.phone || ''
  if (!emailState.email) emailState.email = v.email || ''
}, { immediate: true })

async function saveProfile() {
  savingProfile.value = true
  profileNotice.value = null
  try {
    await $fetch('/api/profile', { method: 'PATCH', body: { name: profileState.name, phone: profileState.phone, location: '' } })
    await refresh(); await refreshNuxtData('pro-dashboard')
    profileNotice.value = { color: 'success', title: 'Profile saved', description: 'Your name/phone were updated. If you changed your phone, verify it below.' }
  } catch (e: any) {
    profileNotice.value = { color: 'error', title: 'Could not save profile', description: e?.data?.statusMessage || e?.message || 'Please try again.' }
  } finally { savingProfile.value = false }
}

async function changeEmail() {
  savingEmail.value = true
  emailNotice.value = null
  try {
    const result = await $fetch<{ email: string; emailVerificationSent: boolean; changed: boolean }>('/api/auth/change-email', { method: 'POST', body: { ...emailState } })
    emailState.password = ''
    await refresh(); await refreshSession()
    emailNotice.value = result.changed
      ? { color: 'success', title: 'Email updated', description: result.emailVerificationSent ? 'We sent a verification link to your new email.' : 'Email updated. You can resend verification below.' }
      : { color: 'success', title: 'Email unchanged', description: 'That is already your current email address.' }
  } catch (e: any) {
    emailNotice.value = { color: 'error', title: 'Could not update email', description: e?.data?.statusMessage || e?.message || 'Please try again.' }
  } finally { savingEmail.value = false }
}

async function sendPhoneCode() {
  sendingCode.value = true
  phoneNotice.value = null
  try {
    const res = await $fetch<{ verified: boolean; dispatched?: boolean; alreadyVerified?: boolean }>('/api/auth/phone/send-code', { method: 'POST' })
    if (res.verified) phoneNotice.value = { color: 'success', title: 'Phone already verified' }
    else phoneNotice.value = { color: 'success', title: 'Code sent', description: 'Enter the 6-digit code to verify your phone.' }
  } catch (e: any) {
    phoneNotice.value = { color: 'error', title: 'Could not send code', description: e?.data?.statusMessage || e?.message || 'Please try again.' }
  } finally { sendingCode.value = false }
}

async function verifyPhoneCode() {
  verifyingCode.value = true
  phoneNotice.value = null
  try {
    await $fetch('/api/auth/phone/verify', { method: 'POST', body: { code: phoneCode.value.join('') } })
    phoneCode.value = []
    await refresh(); await refreshSession()
    phoneNotice.value = { color: 'success', title: 'Phone verified', description: 'Your phone number is now verified.' }
  } catch (e: any) {
    phoneNotice.value = { color: 'error', title: 'Could not verify code', description: e?.data?.statusMessage || e?.message || 'Please try again.' }
  } finally { verifyingCode.value = false }
}

async function sendEmailCode() {
  sendingEmailCode.value = true
  emailNotice.value = null
  try {
    await $fetch('/api/auth/email/send-code', { method: 'POST' })
    emailNotice.value = { color: 'success', title: 'Verification code sent', description: 'Enter the 6-digit code sent to your email.' }
  } catch (e: any) {
    emailNotice.value = { color: 'error', title: 'Could not send code', description: e?.data?.statusMessage || e?.message || 'Please try again.' }
  } finally { sendingEmailCode.value = false }
}

async function verifyEmailCode() {
  verifyingEmailCode.value = true
  emailNotice.value = null
  try {
    await $fetch('/api/auth/email/verify-code', { method: 'POST', body: { code: emailCode.value.join('') } })
    emailCode.value = []
    await refresh(); await refreshSession()
    emailNotice.value = { color: 'success', title: 'Email verified', description: 'Your email is now verified.' }
  } catch (e: any) {
    emailNotice.value = { color: 'error', title: 'Could not verify email', description: e?.data?.statusMessage || e?.message || 'Please try again.' }
  } finally { verifyingEmailCode.value = false }
}

const ownerItems = [
  { label: 'Profile', value: 'profile', icon: 'i-lucide-user' },
  { label: 'Notifications', value: 'notifications', icon: 'i-lucide-bell' },
  { label: 'Appearance', value: 'appearance', icon: 'i-lucide-palette' },
  { label: 'Security', value: 'security', icon: 'i-lucide-shield-check' },
  { label: 'Support', value: 'support', icon: 'i-lucide-life-buoy' },
]
const businessItems = [
  { label: 'Business profile', value: 'profile', icon: 'i-lucide-building-2' },
  { label: 'Team', value: 'team', icon: 'i-lucide-users' },
  { label: 'Notifications', value: 'notifications', icon: 'i-lucide-bell' },
  { label: 'Verification & security', value: 'security', icon: 'i-lucide-shield-check' },
  { label: 'Support', value: 'support', icon: 'i-lucide-life-buoy' },
]

const navItems = computed(() => (area.value === 'business' ? businessItems : ownerItems))
function to(areaValue: SettingsArea, sectionValue: string) { return `/pro/settings/${areaValue}/${sectionValue}` }

const logoutOpen = ref(false)
async function confirmLogout() { logoutOpen.value = false; await clear(); await navigateTo('/login') }

const logoInput = ref<HTMLInputElement | null>(null)
const logoSaving = ref(false)
const coverInput = ref<HTMLInputElement | null>(null)
const coverSaving = ref(false)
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
async function onCoverChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  coverSaving.value = true
  try {
    const form = new FormData()
    form.append('cover', file, file.name)
    await $fetch('/api/pro/cover', { method: 'POST', body: form })
    await refresh(); await refreshNuxtData('pro-dashboard')
  } finally { coverSaving.value = false; if (coverInput.value) coverInput.value.value = '' }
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

          <!-- OWNER -->
          <template v-if="area === 'owner'">
            <div v-if="section === 'profile'" class="space-y-6">
              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <div class="flex items-center gap-2"><UIcon name="i-lucide-user-round" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Owner profile</h3></div>
                <p class="mt-2 text-sm text-muted">Personal account details for the business owner (login credentials).</p>
                <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <UFormField label="Full name" name="name"><UInput v-model="profileState.name" icon="i-lucide-user" class="w-full" /></UFormField>
                  <UFormField label="Phone number" name="phone"><UInput v-model="profileState.phone" icon="i-lucide-phone" class="w-full" /></UFormField>
                </div>
                <div class="mt-4 flex items-center gap-3">
                  <UButton label="Save profile" icon="i-lucide-save" :loading="savingProfile" @click="saveProfile" />
                  <p class="text-xs text-muted">Changing phone requires re-verification.</p>
                </div>
                <UAlert v-if="profileNotice" class="mt-4" :color="profileNotice.color" variant="subtle" :title="profileNotice.title" :description="profileNotice.description" />
              </div>

              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <div class="flex items-center gap-2"><UIcon name="i-lucide-mail" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Email address</h3></div>
                <p class="mt-2 text-sm text-muted">Changing your email requires your password and reverification.</p>
                <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <UFormField label="Email" name="email"><UInput v-model="emailState.email" type="email" icon="i-lucide-mail" class="w-full" /></UFormField>
                  <UFormField label="Current password" name="password"><UInput v-model="emailState.password" type="password" icon="i-lucide-lock" class="w-full" /></UFormField>
                </div>
                <div class="mt-4"><UButton label="Update email" icon="i-lucide-mail-check" :loading="savingEmail" color="neutral" variant="outline" @click="changeEmail" /></div>
                <UAlert v-if="emailNotice" class="mt-4" :color="emailNotice.color" variant="subtle" :title="emailNotice.title" :description="emailNotice.description" />
              </div>

              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <div class="flex items-center gap-2"><UIcon name="i-lucide-badge-check" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Verification</h3></div>
                <div class="mt-4 space-y-4">
                  <div class="rounded-lg border border-default p-4">
                    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p class="text-sm font-medium text-highlighted">Email</p>
                        <p class="text-sm text-muted break-all">{{ owner?.email || '—' }}</p>
                      </div>
                      <div class="flex items-center gap-2">
                        <UBadge :color="owner?.emailVerified ? 'success' : 'warning'" variant="subtle" :label="owner?.emailVerified ? 'Verified' : 'Not verified'" />
                        <UButton v-if="!owner?.emailVerified" label="Magic link" size="xs" color="neutral" variant="outline" :loading="resendingEmail" @click="resendEmailVerification" />
                        <UButton v-if="!owner?.emailVerified" label="Send code" size="xs" color="neutral" variant="outline" :loading="sendingEmailCode" @click="sendEmailCode" />
                      </div>
                    </div>
                    <div v-if="!owner?.emailVerified" class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                      <UPinInput v-model="emailCode" :length="6" otp type="number" />
                      <UButton label="Verify code" icon="i-lucide-check" :loading="verifyingEmailCode" @click="verifyEmailCode" />
                    </div>
                  </div>
                  <div class="rounded-lg border border-default p-4">
                    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p class="text-sm font-medium text-highlighted">Phone</p>
                        <p class="text-sm text-muted">{{ owner?.phone || 'Add a phone number above' }}</p>
                      </div>
                      <UBadge :color="owner?.phoneVerified ? 'success' : 'warning'" variant="subtle" :label="owner?.phoneVerified ? 'Verified' : 'Not verified'" />
                    </div>
                    <div v-if="!owner?.phoneVerified" class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                      <UPinInput v-model="phoneCode" :length="6" otp type="number" />
                      <div class="flex gap-2">
                        <UButton label="Send code" icon="i-lucide-send" color="neutral" variant="outline" :loading="sendingCode" @click="sendPhoneCode" />
                        <UButton label="Verify" icon="i-lucide-check" :loading="verifyingCode" @click="verifyPhoneCode" />
                      </div>
                    </div>
                  </div>
                </div>
                <UAlert v-if="phoneNotice" class="mt-4" :color="phoneNotice.color" variant="subtle" :title="phoneNotice.title" :description="phoneNotice.description" />
              </div>
            </div>

            <div v-else-if="section === 'notifications'" class="space-y-5">
              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <div class="flex items-center gap-2"><UIcon name="i-lucide-bell-ring" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Notification preferences</h3></div>
                <p class="mt-2 text-sm text-muted">Choose how you want to be notified about jobs, quotes, and messages.</p>
              </div>
              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <p class="font-medium text-highlighted">New matching jobs</p>
                <p class="mt-1 text-sm text-muted">When a customer posts a job in your category and radius.</p>
                <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <UCheckbox v-model="notifPrefs.newJobsEmail" label="Email" description="New job alerts (default)" />
                  <UCheckbox v-model="notifPrefs.newJobsSms" label="SMS" description="Text message alerts" />
                </div>
              </div>
              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <p class="font-medium text-highlighted">Quotes &amp; job updates</p>
                <p class="mt-1 text-sm text-muted">Updates when customers respond to your quotes or job status changes.</p>
                <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <UCheckbox v-model="notifPrefs.quoteUpdatesEmail" label="Email" description="Quote/job updates" />
                  <UCheckbox v-model="notifPrefs.quoteUpdatesSms" label="SMS" description="Text updates" />
                </div>
              </div>
              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <p class="font-medium text-highlighted">Messages</p>
                <p class="mt-1 text-sm text-muted">New customer messages and conversation activity.</p>
                <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <UCheckbox v-model="notifPrefs.messagesEmail" label="Email" description="Message alerts" />
                  <UCheckbox v-model="notifPrefs.messagesSms" label="SMS" description="Text alerts" />
                </div>
              </div>
              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <p class="font-medium text-highlighted">Reminders &amp; tips</p>
                <p class="mt-1 text-sm text-muted">Reminders and occasional product tips.</p>
                <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <UCheckbox v-model="notifPrefs.remindersEmail" label="Email reminders" description="Job reminders" />
                  <UCheckbox v-model="notifPrefs.remindersSms" label="SMS reminders" description="Text reminders" />
                </div>
                <div class="mt-4"><UCheckbox v-model="notifPrefs.marketingEmail" label="Promotional emails" description="Tips, offers, and product news" /></div>
              </div>
            </div>

            <div v-else-if="section === 'appearance'" class="rounded-xl border border-default bg-default p-5 sm:p-6">
              <div class="flex items-center justify-between gap-4">
                <div>
                  <div class="flex items-center gap-2"><UIcon name="i-lucide-palette" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Appearance</h3></div>
                  <p class="mt-2 text-sm text-muted">Light and dark mode.</p>
                </div>
                <UColorModeButton />
              </div>
            </div>

            <div v-else-if="section === 'security'" class="space-y-6">
              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <div class="flex items-center gap-2"><UIcon name="i-lucide-key-round" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Change password</h3></div>
                <p class="mt-2 text-sm text-muted">Use a strong password you don’t use elsewhere.</p>
                <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <UFormField label="Current password" name="currentPassword" required class="sm:col-span-2"><UInput v-model="passwordState.currentPassword" type="password" icon="i-lucide-lock" class="w-full" /></UFormField>
                  <UFormField label="New password" name="newPassword" required><UInput v-model="passwordState.newPassword" type="password" icon="i-lucide-lock-keyhole" class="w-full" /></UFormField>
                  <UFormField label="Confirm new password" name="confirmPassword" required><UInput v-model="passwordState.confirmPassword" type="password" icon="i-lucide-lock-keyhole" class="w-full" /></UFormField>
                </div>
                <UAlert v-if="passwordNotice" class="mt-4" :color="passwordNotice.color" variant="subtle" :title="passwordNotice.title" :description="passwordNotice.description" />
                <div class="mt-4 flex justify-end"><UButton label="Update password" icon="i-lucide-shield-check" color="neutral" variant="outline" :loading="savingPassword" @click="changePassword" /></div>
              </div>
              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <div class="flex items-center justify-between gap-4">
                  <div><p class="font-medium text-highlighted">Session</p><p class="mt-1 text-sm text-muted">Log out of this device.</p></div>
                  <UButton label="Log out" icon="i-lucide-log-out" color="error" variant="soft" @click="logoutOpen = true" />
                </div>
              </div>
            </div>

            <div v-else class="space-y-6">
              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <div class="flex items-center gap-2"><UIcon name="i-lucide-life-buoy" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Owner support</h3></div>
                <p class="mt-2 text-sm text-muted">Need help with your account?</p>
                <div class="mt-4"><UButton to="/contact" label="Contact support" icon="i-lucide-message-circle" color="neutral" variant="outline" /></div>
              </div>
            </div>
          </template>

          <!-- BUSINESS -->
          <template v-else>
            <div v-if="section === 'profile'" class="space-y-6">
              <div class="overflow-hidden rounded-xl border border-default bg-default">
                <div class="relative h-36 sm:h-48 bg-gradient-to-r from-primary/20 via-primary/10 to-emerald-100 dark:to-emerald-950/30">
                  <img v-if="business?.coverImage" :src="business.coverImage" :alt="`${business?.businessName || 'Business'} cover image`" class="absolute inset-0 h-full w-full object-cover">
                  <div class="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                  <div class="absolute right-3 bottom-3">
                    <UButton label="Change cover" icon="i-lucide-image-plus" color="neutral" variant="solid" size="sm" :loading="coverSaving" @click="coverInput?.click()" />
                  </div>
                  <input ref="coverInput" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="onCoverChange">
                </div>
                <div class="p-5 sm:p-6">
                  <div class="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <button type="button" class="group relative shrink-0 self-start rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label="Change business logo" @click="logoInput?.click()">
                      <UAvatar :src="business?.logo || undefined" :alt="business?.businessName || 'Business logo'" class="size-24 rounded-xl text-2xl ring-1 ring-default" />
                      <span class="absolute inset-0 flex items-center justify-center rounded-xl bg-black/35 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"><UIcon name="i-lucide-camera" class="size-5" /></span>
                    </button>
                    <div>
                      <p class="text-base font-semibold text-highlighted">{{ business?.businessName || 'Business profile' }}</p>
                      <p class="mt-1 text-sm text-muted">Your public portfolio shows your logo, cover image, services, completed jobs, and reviews.</p>
                      <div class="mt-3 flex flex-wrap gap-2">
                        <UButton label="Change logo" icon="i-lucide-upload" color="neutral" variant="outline" size="sm" :loading="logoSaving" @click="logoInput?.click()" />
                        <UButton v-if="business?.slug || business?.id" :to="`/pros/${business?.slug || business?.id}`" target="_blank" label="View public portfolio" icon="i-lucide-external-link" color="neutral" variant="ghost" size="sm" />
                      </div>
                      <input ref="logoInput" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="onLogoChange">
                    </div>
                  </div>
                </div>
              </div>

              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <div class="flex items-center gap-2"><UIcon name="i-lucide-briefcase-business" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Public portfolio</h3></div>
                    <p class="mt-1 text-sm text-muted">How customers see your business, performance, and feedback.</p>
                  </div>
                  <UButton v-if="business?.id" :to="`/pros/${business?.slug || business.id}`" target="_blank" label="View public profile" size="sm" color="neutral" variant="outline" icon="i-lucide-external-link" />
                </div>
                <div class="mt-5 grid gap-3 sm:grid-cols-3">
                  <div class="rounded-lg border border-default p-4">
                    <p class="text-xs text-muted">Completed jobs</p>
                    <p class="mt-1 text-2xl font-semibold text-highlighted">{{ publicBiz?.completedJobs ?? 0 }}</p>
                  </div>
                  <div class="rounded-lg border border-default p-4">
                    <p class="text-xs text-muted">Average rating</p>
                    <p class="mt-1 text-2xl font-semibold text-highlighted">{{ publicBiz?.avgRating ? Number(publicBiz.avgRating).toFixed(1) + ' ★' : 'No ratings yet' }}</p>
                  </div>
                  <div class="rounded-lg border border-default p-4">
                    <p class="text-xs text-muted">Reviews</p>
                    <p class="mt-1 text-2xl font-semibold text-highlighted">{{ publicBiz?.reviewCount ?? 0 }}</p>
                  </div>
                </div>
                <div v-if="publicBiz?.reviews?.length" class="mt-5 space-y-3">
                  <p class="text-sm font-medium text-highlighted">Recent customer feedback</p>
                  <div v-for="r in publicBiz.reviews.slice(0,3)" :key="r.id" class="rounded-lg border border-default p-3">
                    <div class="flex items-center justify-between gap-2">
                      <p class="text-sm font-medium text-highlighted">{{ r.customerName || 'Customer' }}</p>
                      <p class="text-xs text-muted">{{ r.rating }}★</p>
                    </div>
                    <p v-if="r.comment" class="mt-1 text-sm text-muted">{{ r.comment }}</p>
                  </div>
                </div>
                <p v-else class="mt-5 text-sm text-muted">No customer feedback yet. Completed jobs and reviews will appear here.</p>
              </div>

              <DashboardProBusinessProfileForm mode="settings" />
            </div>

            <div v-else-if="section === 'team'" class="space-y-6">
              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <div class="flex items-center gap-2"><UIcon name="i-lucide-users" class="size-4 text-primary" /><h3 class="font-semibold text-highlighted">Team / workers</h3></div>
                <p class="mt-2 text-sm text-muted">Add assistants who can help manage this business. Workers belong to one business and get only the permissions you allow.</p>
                <div class="mt-5 space-y-3">
                  <div v-for="m in teamMembers" :key="m.id" class="flex flex-col gap-3 rounded-lg border border-default p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p class="text-sm font-medium text-highlighted">{{ m.name || m.email }} <UBadge size="xs" color="neutral" variant="subtle" :label="m.memberRole" class="ml-2" /></p>
                      <p class="text-xs text-muted">{{ m.email }}</p>
                      <p class="mt-1 text-xs text-muted">Perms: {{ [m.canManageBusiness && 'manage business', m.canManageJobs && 'jobs', m.canMessage && 'messages', m.canViewFinancials && 'financials'].filter(Boolean).join(', ') || 'none' }}</p>
                    </div>
                    <UButton v-if="m.memberRole !== 'owner'" label="Remove" size="xs" color="error" variant="ghost" @click="removeWorker(m.id)" />
                  </div>
                  <p v-if="!teamMembers.length" class="text-sm text-muted">No team members yet.</p>
                </div>
              </div>

              <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
                <h3 class="font-semibold text-highlighted">Add worker / assistant</h3>
                <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <UFormField label="Name"><UInput v-model="newWorker.name" class="w-full" /></UFormField>
                  <UFormField label="Email"><UInput v-model="newWorker.email" type="email" class="w-full" /></UFormField>
                  <UFormField label="Phone"><UInput v-model="newWorker.phone" class="w-full" /></UFormField>
                </div>
                <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <UCheckbox v-model="newWorker.canManageJobs" label="Can manage jobs/quotes" />
                  <UCheckbox v-model="newWorker.canMessage" label="Can message customers" />
                  <UCheckbox v-model="newWorker.canManageBusiness" label="Can manage business details" />
                  <UCheckbox v-model="newWorker.canViewFinancials" label="Can view financials" />
                </div>
                <UAlert v-if="teamNotice" class="mt-4" :color="teamNotice.color" variant="subtle" :title="teamNotice.title" :description="teamNotice.description" />
                <div class="mt-4 flex justify-end"><UButton label="Send invite" icon="i-lucide-user-plus" :loading="addingWorker" @click="addWorker" /></div>
              </div>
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
  <DashboardConfirmModal v-model:open="logoutOpen" title="Log out?" description="You will need to sign in again to access this account." confirm-label="Log out" color="error" @confirm="confirmLogout" />
</template>
