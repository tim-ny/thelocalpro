<script setup lang="ts">
import type { DashboardResponse } from '../../../shared/types/dashboard'

type SettingsSection =
  | 'profile'
  | 'notifications'
  | 'security'
  | 'appearance'
  | 'job-preferences'
  | 'help'
  | 'support'
  | 'accessibility'

const route = useRoute()
const { clear, user, fetch: refreshSession } = useUserSession()
const { open: openPostJobModal } = usePostJobModal()

const settingsGroups = [
  {
    title: 'Personal',
    items: [
      { label: 'Profile', value: 'profile', icon: 'i-lucide-user' },
      { label: 'Appearance', value: 'appearance', icon: 'i-lucide-palette' },
      {
        label: 'Job preferences',
        value: 'job-preferences',
        icon: 'i-lucide-sliders-horizontal',
      },
      { label: 'Security', value: 'security', icon: 'i-lucide-shield-check' },
    ],
  },
  {
    title: 'Notifications',
    items: [
      { label: 'Notifications', value: 'notifications', icon: 'i-lucide-bell' },
    ],
  },
  {
    title: 'Support',
    items: [
      { label: 'Help', value: 'help', icon: 'i-lucide-circle-help' },
      { label: 'Support', value: 'support', icon: 'i-lucide-life-buoy' },
      {
        label: 'Accessibility',
        value: 'accessibility',
        icon: 'i-lucide-accessibility',
      },
    ],
  },
]

const section = computed<SettingsSection>(
  () => String(route.params.section || 'profile') as SettingsSection,
)

const { data } = useNuxtData<DashboardResponse>('customer-dashboard')
const profile = computed(() => data.value?.profile)
const profileReady = computed(() => !!data.value?.profile)
const stats = computed(
  () =>
    data.value?.stats ?? {
      active: 0,
      quoted: 0,
      inProgress: 0,
      unreadMessages: 0,
    },
)
const displayName = computed(
  () =>
    profile.value?.name ||
    profile.value?.email ||
    user.value?.email ||
    'Your account',
)

function menuItems(items: { label: string; value: string; icon: string }[]) {
  return items.map((item) => ({
    ...item,
    to: `/settings/${item.value}`,
    active: section.value === item.value,
  }))
}
const logoutOpen = ref(false)
async function confirmLogout() {
  logoutOpen.value = false
  await clear()
  await navigateTo('/login')
}

const savingProfile = ref(false)
const profileNotice = ref<{
  color: 'success' | 'error'
  title: string
  description?: string
} | null>(null)
const profileState = reactive({ name: '', location: '', phone: '' })

watch(
  profile,
  (value) => {
    if (!value) return
    if (!profileState.name && !profileState.location && !profileState.phone) {
      profileState.name = value.name || ''
      profileState.location = value.location || ''
      profileState.phone = value.phone || ''
    }
  },
  { immediate: true },
)

async function saveProfile() {
  savingProfile.value = true
  profileNotice.value = null
  try {
    await $fetch('/api/profile', {
      method: 'PATCH',
      body: {
        name: profileState.name,
        location: profileState.location,
        phone: profileState.phone,
      },
    })
    await refreshNuxtData('customer-dashboard')
    await refreshSession()
    profileNotice.value = {
      color: 'success',
      title: 'Profile saved',
      description: 'Your details were updated.',
    }
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string }; message?: string }
    profileNotice.value = {
      color: 'error',
      title: 'Could not save profile',
      description:
        err.data?.statusMessage || err.message || 'Please try again.',
    }
  } finally {
    savingProfile.value = false
  }
}

const savingEmail = ref(false)
const emailNotice = ref<{
  color: 'success' | 'error'
  title: string
  description?: string
} | null>(null)
const emailState = reactive({ email: '', password: '' })
watch(
  profile,
  (value) => {
    if (value && !emailState.email) emailState.email = value.email
  },
  { immediate: true },
)

async function changeEmail() {
  savingEmail.value = true
  emailNotice.value = null
  try {
    const result = await $fetch<{
      email: string
      emailVerificationSent: boolean
      changed: boolean
    }>('/api/auth/change-email', { method: 'POST', body: { ...emailState } })
    emailState.password = ''
    await refreshNuxtData('customer-dashboard')
    await refreshSession()
    emailNotice.value = result.changed
      ? {
          color: 'success',
          title: 'Email updated',
          description: result.emailVerificationSent
            ? 'We sent a verification link to your new email.'
            : 'Email updated. You can resend the verification link below.',
        }
      : {
          color: 'success',
          title: 'Email unchanged',
          description: 'That is already your current email address.',
        }
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string }; message?: string }
    emailNotice.value = {
      color: 'error',
      title: 'Could not update email',
      description:
        err.data?.statusMessage || err.message || 'Please try again.',
    }
  } finally {
    savingEmail.value = false
  }
}

const savingPassword = ref(false)
const passwordNotice = ref<{
  color: 'success' | 'error'
  title: string
  description?: string
} | null>(null)
const passwordState = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})

async function changePassword() {
  savingPassword.value = true
  passwordNotice.value = null
  try {
    await $fetch('/api/auth/change-password', {
      method: 'POST',
      body: { ...passwordState },
    })
    passwordState.currentPassword = ''
    passwordState.newPassword = ''
    passwordState.confirmPassword = ''
    passwordNotice.value = {
      color: 'success',
      title: 'Password updated',
      description: 'Your password has been changed.',
    }
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string }; message?: string }
    passwordNotice.value = {
      color: 'error',
      title: 'Could not update password',
      description:
        err.data?.statusMessage || err.message || 'Please try again.',
    }
  } finally {
    savingPassword.value = false
  }
}

async function onAvatarSaved() {
  await refreshNuxtData('customer-dashboard')
  await refreshSession()
}

type NotifPrefs = {
  jobPostedEmail: boolean
  jobPostedSms: boolean
  quoteUpdatesEmail: boolean
  quoteUpdatesSms: boolean
  messagesEmail: boolean
  messagesSms: boolean
  remindersEmail: boolean
  remindersSms: boolean
  marketingEmail: boolean
}
const notifDefaults: NotifPrefs = {
  jobPostedEmail: true,
  jobPostedSms: false,
  quoteUpdatesEmail: true,
  quoteUpdatesSms: false,
  messagesEmail: true,
  messagesSms: false,
  remindersEmail: true,
  remindersSms: false,
  marketingEmail: false,
}
const notifPrefs = ref<NotifPrefs>({ ...notifDefaults })
onMounted(() => {
  try {
    const raw = localStorage.getItem('tlp-notif-prefs')
    if (raw) notifPrefs.value = { ...notifDefaults, ...JSON.parse(raw) }
  } catch {}
  if (profile.value?.marketingOptIn) notifPrefs.value.marketingEmail = true
})
watch(
  notifPrefs,
  (v) => {
    try {
      localStorage.setItem('tlp-notif-prefs', JSON.stringify(v))
    } catch {}
  },
  { deep: true },
)
</script>

<template>
  <UCard>
    <h2 class="sr-only">Settings</h2>
    <!-- Mobile gets a dedicated grouped settings hub + section layout. -->
    <DashboardMobileSettingsNav :section="String(route.params.section || '')" />

    <div class="grid gap-5 md:grid-cols-[15rem_minmax(0,1fr)]">
      <aside
        class="hidden space-y-5 border-default md:block md:border-r md:pr-4"
        aria-label="Settings sections"
      >
        <div v-for="group in settingsGroups" :key="group.title">
          <h3 class="mb-2 px-2 text-xs font-semibold text-muted">
            {{ group.title }}
          </h3>
          <UNavigationMenu
            :items="menuItems(group.items)"
            orientation="vertical"
            class="-mx-1"
          />
        </div>
      </aside>

      <div
        class="min-w-0"
        :class="route.params.section ? 'block' : 'hidden md:block'"
      >
        <div v-if="section === 'profile'" class="space-y-6">
          <div v-if="!profileReady" class="rounded-xl border border-default bg-default p-5 sm:p-6 space-y-4">
            <USkeleton class="h-16 w-16 rounded-full" />
            <USkeleton class="h-10 w-full" />
            <USkeleton class="h-10 w-full" />
            <USkeleton class="h-10 w-2/3" />
          </div>
          <template v-else>
          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <DashboardProfileAvatarUploader
              :avatar="profile?.avatar"
              :name="displayName"
              @saved="onAvatarSaved"
            />
          </div>

          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <div class="flex items-center gap-2">
              <UIcon
                name="i-lucide-user-round"
                class="size-4 text-primary"
                aria-hidden="true"
              />
              <h3 class="font-semibold text-highlighted">Basic information</h3>
            </div>
            <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <UFormField label="Full name" name="name" required>
                <UInput
                  v-model="profileState.name"
                  icon="i-lucide-user"
                  placeholder="Your name"
                  class="w-full"
                />
              </UFormField>
              <UFormField label="Phone number" name="phone">
                <UInput
                  v-model="profileState.phone"
                  icon="i-lucide-phone"
                  placeholder="+254 712 345 678"
                  class="w-full"
                />
              </UFormField>
              <UFormField
                label="Location"
                name="location"
                class="sm:col-span-2"
              >
                <UInput
                  v-model="profileState.location"
                  icon="i-lucide-map-pin"
                  placeholder="City or area"
                  class="w-full"
                />
              </UFormField>
            </div>
            <div v-if="profileNotice" class="mt-4">
              <UAlert
                :color="profileNotice.color"
                variant="subtle"
                :title="profileNotice.title"
                :description="profileNotice.description"
              />
            </div>
            <div class="mt-5 flex justify-end">
              <UButton
                label="Save changes"
                icon="i-lucide-save"
                :loading="savingProfile"
                @click="saveProfile"
              />
            </div>
          </div>

          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <div class="flex items-center gap-2">
              <UIcon
                name="i-lucide-mail"
                class="size-4 text-primary"
                aria-hidden="true"
              />
              <h3 class="font-semibold text-highlighted">Email address</h3>
            </div>
            <p class="mt-2 text-sm leading-relaxed text-muted">
              Changing your email will require verification of the new address.
            </p>
            <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <UFormField
                label="Email"
                name="email"
                required
                class="sm:col-span-2"
              >
                <UInput
                  v-model="emailState.email"
                  type="email"
                  icon="i-lucide-mail"
                  placeholder="you@example.com"
                  class="w-full"
                />
              </UFormField>
              <UFormField
                label="Current password"
                name="emailPassword"
                required
                help="Required to confirm this change."
                class="sm:col-span-2"
              >
                <UInput
                  v-model="emailState.password"
                  type="password"
                  icon="i-lucide-lock"
                  placeholder="Enter your password"
                  class="w-full"
                />
              </UFormField>
            </div>
            <div class="mt-4 flex flex-wrap items-center gap-3">
              <UBadge
                :color="profile?.emailVerified ? 'success' : 'warning'"
                variant="subtle"
                :icon="
                  profile?.emailVerified
                    ? 'i-lucide-badge-check'
                    : 'i-lucide-clock'
                "
              >
                {{
                  profile?.emailVerified
                    ? 'Email verified'
                    : 'Verification pending'
                }}
              </UBadge>
              <span class="text-xs text-muted"
                >Current: {{ profile?.email }}</span
              >
            </div>
            <div v-if="emailNotice" class="mt-4">
              <UAlert
                :color="emailNotice.color"
                variant="subtle"
                :title="emailNotice.title"
                :description="emailNotice.description"
              />
            </div>
            <div class="mt-5 flex justify-end">
              <UButton
                label="Update email"
                icon="i-lucide-mail-check"
                color="neutral"
                variant="outline"
                :loading="savingEmail"
                @click="changeEmail"
              />
            </div>
          </div>
          </template>
        </div>

        <div v-else-if="section === 'notifications'" class="space-y-5">
          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <div class="flex items-center gap-2">
              <UIcon
                name="i-lucide-bell-ring"
                class="size-4 text-primary"
                aria-hidden="true"
              />
              <h3 class="font-semibold text-highlighted">
                Notification preferences
              </h3>
            </div>
            <p class="mt-2 text-sm leading-relaxed text-muted">
              Choose how you want to be notified. Email is on by default for job
              updates.
            </p>
          </div>

          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <div class="flex items-start gap-3">
              <div
                class="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-inset ring-primary/15"
              >
                <UIcon
                  name="i-lucide-briefcase"
                  class="size-4"
                  aria-hidden="true"
                />
              </div>
              <div class="min-w-0 flex-1">
                <p class="font-medium text-highlighted">
                  Job posted &amp; quote updates
                </p>
                <p class="mt-1 text-sm text-muted">
                  Get notified when your job is posted and when pros send
                  quotes.
                </p>
                <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <UCheckbox
                    v-model="notifPrefs.jobPostedEmail"
                    label="Email"
                    description="Job posted confirmation (default)"
                  />
                  <UCheckbox
                    v-model="notifPrefs.jobPostedSms"
                    label="SMS"
                    description="Text message to your phone"
                  />
                  <UCheckbox
                    v-model="notifPrefs.quoteUpdatesEmail"
                    label="Quote email updates"
                    description="When a pro sends a quote"
                  />
                  <UCheckbox
                    v-model="notifPrefs.quoteUpdatesSms"
                    label="Quote SMS updates"
                    description="Text when a quote arrives"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <div class="flex items-start gap-3">
              <div
                class="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-inset ring-primary/15"
              >
                <UIcon
                  name="i-lucide-message-square"
                  class="size-4"
                  aria-hidden="true"
                />
              </div>
              <div class="min-w-0 flex-1">
                <p class="font-medium text-highlighted">Messages</p>
                <p class="mt-1 text-sm text-muted">
                  Stay on top of conversations with pros.
                </p>
                <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <UCheckbox
                    v-model="notifPrefs.messagesEmail"
                    label="Email"
                    description="New message alerts"
                  />
                  <UCheckbox
                    v-model="notifPrefs.messagesSms"
                    label="SMS"
                    description="Text for new messages"
                  />
                </div>
                <p class="mt-3 text-xs text-muted">
                  {{ stats.unreadMessages }} unread message<span
                    v-if="stats.unreadMessages !== 1"
                    >s</span
                  >
                  in your inbox.
                </p>
              </div>
            </div>
          </div>

          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <div class="flex items-start gap-3">
              <div
                class="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-inset ring-primary/15"
              >
                <UIcon
                  name="i-lucide-calendar-clock"
                  class="size-4"
                  aria-hidden="true"
                />
              </div>
              <div class="min-w-0 flex-1">
                <p class="font-medium text-highlighted">Reminders</p>
                <p class="mt-1 text-sm text-muted">
                  Helpful reminders about your jobs and appointments.
                </p>
                <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <UCheckbox
                    v-model="notifPrefs.remindersEmail"
                    label="Email reminders"
                    description="Job and appointment reminders"
                  />
                  <UCheckbox
                    v-model="notifPrefs.remindersSms"
                    label="SMS reminders"
                    description="Text reminders"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <div class="flex items-start gap-3">
              <div
                class="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-inset ring-primary/15"
              >
                <UIcon
                  name="i-lucide-megaphone"
                  class="size-4"
                  aria-hidden="true"
                />
              </div>
              <div class="min-w-0 flex-1">
                <p class="font-medium text-highlighted">
                  Promotions &amp; tips
                </p>
                <p class="mt-1 text-sm text-muted">
                  Occasional product updates, home tips, and offers.
                </p>
                <div class="mt-4">
                  <UCheckbox
                    v-model="notifPrefs.marketingEmail"
                    label="Promotional emails"
                    description="Tips, offers, and product news"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="section === 'security'" class="space-y-3">
          <DashboardVerificationPanel
            v-if="profile"
            :email-verified="profile.emailVerified"
            :phone-verified="profile.phoneVerified"
            :phone="profile.phone"
            @refreshed="refreshNuxtData('customer-dashboard')"
          />
          <div
            class="flex items-center justify-between gap-4 rounded-md border border-default p-4"
          >
            <div>
              <p class="font-medium text-highlighted">Email verification</p>
              <p class="text-sm text-muted">
                {{
                  profile?.emailVerified
                    ? 'Contact email verified'
                    : 'Verification pending'
                }}
              </p>
            </div>
            <UBadge
              :color="profile?.emailVerified ? 'success' : 'warning'"
              variant="subtle"
              >{{ profile?.emailVerified ? 'Verified' : 'Pending' }}</UBadge
            >
          </div>
          <div
            class="flex items-center justify-between gap-4 rounded-md border border-default p-4"
          >
            <div>
              <p class="font-medium text-highlighted">Phone verification</p>
              <p class="text-sm text-muted">
                {{
                  profile?.phoneVerified
                    ? 'Phone verified'
                    : 'Verification pending'
                }}
              </p>
            </div>
            <UBadge
              :color="profile?.phoneVerified ? 'success' : 'warning'"
              variant="subtle"
              >{{ profile?.phoneVerified ? 'Verified' : 'Pending' }}</UBadge
            >
          </div>
          <div class="rounded-xl border border-default bg-default p-5 sm:p-6">
            <div class="flex items-center gap-2">
              <UIcon
                name="i-lucide-key-round"
                class="size-4 text-primary"
                aria-hidden="true"
              />
              <h3 class="font-semibold text-highlighted">Change password</h3>
            </div>
            <p class="mt-2 text-sm leading-relaxed text-muted">
              Use a strong password you don’t use elsewhere.
            </p>
            <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <UFormField
                label="Current password"
                name="currentPassword"
                required
                class="sm:col-span-2"
                ><UInput
                  v-model="passwordState.currentPassword"
                  type="password"
                  icon="i-lucide-lock"
                  placeholder="Current password"
                  class="w-full"
              /></UFormField>
              <UFormField
                label="New password"
                name="newPassword"
                required
                help="At least 8 characters."
                ><UInput
                  v-model="passwordState.newPassword"
                  type="password"
                  icon="i-lucide-lock-keyhole"
                  placeholder="New password"
                  class="w-full"
              /></UFormField>
              <UFormField
                label="Confirm new password"
                name="confirmPassword"
                required
                ><UInput
                  v-model="passwordState.confirmPassword"
                  type="password"
                  icon="i-lucide-lock-keyhole"
                  placeholder="Confirm new password"
                  class="w-full"
              /></UFormField>
            </div>
            <div v-if="passwordNotice" class="mt-4">
              <UAlert
                :color="passwordNotice.color"
                variant="subtle"
                :title="passwordNotice.title"
                :description="passwordNotice.description"
              />
            </div>
            <div class="mt-5 flex justify-end">
              <UButton
                label="Update password"
                icon="i-lucide-shield-check"
                variant="soft"
                :loading="savingPassword"
                @click="changePassword"
              />
            </div>
          </div>
          <div
            class="flex items-center justify-between gap-4 rounded-md border border-default p-4"
          >
            <div>
              <p class="font-medium text-highlighted">Session</p>
              <p class="text-sm text-muted">Log out of this device.</p>
            </div>
            <UButton
              label="Log out"
              icon="i-lucide-log-out"
              variant="solid"
              color="error"
              @click="logoutOpen = true"
            />
          </div>
        </div>

        <div v-else-if="section === 'appearance'">
          <div
            class="flex items-center justify-between gap-4 rounded-md border border-default p-4"
          >
            <div>
              <p class="font-medium text-highlighted">Theme</p>
              <p class="text-sm text-muted">Light + dark mode.</p>
            </div>
            <UColorModeButton />
          </div>
        </div>

        <div v-else-if="section === 'job-preferences'" class="space-y-3">
          <div class="rounded-md border border-default p-4">
            <p class="font-medium text-highlighted">Location</p>
            <p class="mt-1 text-sm text-muted">
              {{ profile?.location || 'Add a location when posting a job.' }}
            </p>
          </div>
          <div class="rounded-md border border-default p-4">
            <p class="font-medium text-highlighted">Categories + scope</p>
            <p class="mt-1 text-sm text-muted">
              Choose a category + add photos + scope when posting. Saved
              category preferences + service-area matching aren’t added yet.
            </p>
          </div>
          <div class="rounded-md border border-default p-4">
            <p class="font-medium text-highlighted">Saved pros</p>
            <p class="mt-1 text-sm text-muted">
              Saved pros persistence isn’t connected yet.
            </p>
            <UButton
              to="/saved"
              label="Open saved pros"
              size="sm"
              variant="outline"
              color="neutral"
              class="mt-3"
            />
          </div>
          <UButton label="Post a job" @click="openPostJobModal" />
        </div>

        <div v-else-if="section === 'help'" class="space-y-3">
          <div class="rounded-md border border-default p-4">
            <p class="font-medium text-highlighted">Help Center</p>
            <p class="mt-1 text-sm text-muted">
              Guides for finding pros, posting jobs, quotes, scheduling,
              payments + verification.
            </p>
            <UButton
              to="/help"
              label="Open help"
              size="sm"
              variant="outline"
              color="neutral"
              class="mt-3"
            />
          </div>
          <div class="rounded-md border border-default p-4">
            <p class="font-medium text-highlighted">FAQ + troubleshooting</p>
            <p class="mt-1 text-sm text-muted">
              Account verification, inbox, responsive + PWA install, payments +
              disputes.
            </p>
            <UButton
              to="/support"
              label="Support Center"
              size="sm"
              variant="outline"
              color="neutral"
              class="mt-3"
            />
          </div>
        </div>

        <div v-else-if="section === 'support'" class="space-y-3">
          <div class="rounded-md border border-default p-4">
            <p class="font-medium text-highlighted">Contact support</p>
            <p class="mt-1 text-sm text-muted">
              Questions, safety + disputes + account issues. Keep verification
              codes + passwords out of messages.
            </p>
            <UButton
              to="/contact"
              label="Contact form"
              size="sm"
              variant="soft"
              class="mt-3"
            />
          </div>
          <div class="rounded-md border border-default p-4">
            <p class="font-medium text-highlighted">Report a concern</p>
            <p class="mt-1 text-sm text-muted">
              Report fraud, inappropriate content, suspicious accounts +
              incomplete work.
            </p>
            <UButton
              to="/support"
              label="Report + get help"
              size="sm"
              variant="soft"
              class="mt-3"
            />
          </div>
        </div>

        <div v-else-if="section === 'accessibility'" class="space-y-3">
          <div class="rounded-md border border-default p-4">
            <p class="font-medium text-highlighted">Accessibility</p>
            <p class="mt-1 text-sm text-muted">
              Keyboard navigation, responsive layouts, contrast + reduced-motion
              + feedback.
            </p>
            <div class="mt-3 flex flex-wrap gap-2">
              <UButton
                to="/accessibility"
                label="Accessibility statement"
                size="sm"
                variant="soft"
              /><UButton
                :to="`mailto:support@thelocalpro.com?subject=Accessibility%20feedback`"
                label="Send feedback"
                size="sm"
                variant="ghost"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </UCard>
  <DashboardConfirmModal v-model:open="logoutOpen" title="Log out?" description="You will need to sign in again to access your account." confirm-label="Log out" color="error" @confirm="confirmLogout" />
</template>
