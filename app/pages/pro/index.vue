<script setup lang="ts">
definePageMeta({ middleware: 'pro-auth' })
useSeoMeta({ title: 'Pro dashboard', robots: 'noindex, follow' })

const { data, pending, refresh } = await useFetch('/api/pro/profile')
const profile = computed(() => data.value?.profile)
const user = computed(() => data.value?.user)
const needsOnboarding = computed(() => !profile.value?.onboardingCompleted)
</script>

<template>
  <UContainer class="py-8 sm:py-12">
    <div class="mx-auto max-w-6xl space-y-6">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-sm font-medium text-primary">Service provider workspace</p>
          <h1 class="mt-2 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">
            {{ profile?.businessName || 'Welcome to TheLocalPro' }}
          </h1>
          <p class="mt-2 text-sm leading-relaxed text-muted sm:text-base">
            {{ needsOnboarding ? 'Complete your business profile to start receiving matched leads.' : 'Manage your business profile and get ready for leads.' }}
          </p>
        </div>
        <div class="flex gap-2">
          <UButton v-if="needsOnboarding" to="/pro/onboarding" label="Complete onboarding" icon="i-lucide-arrow-right" color="primary" />
          <UButton v-else to="/pro/onboarding" label="Edit profile" icon="i-lucide-pencil" color="neutral" variant="outline" />
        </div>
      </div>

      <div v-if="pending" class="grid gap-4 sm:grid-cols-3">
        <UCard v-for="n in 3" :key="n"><USkeleton class="h-20 w-full" /></UCard>
      </div>

      <template v-else>
        <div class="grid gap-4 sm:grid-cols-3">
          <UCard variant="outline">
            <div class="flex items-start gap-3">
              <div class="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-inset ring-primary/15"><UIcon name="i-lucide-badge-check" class="size-5" /></div>
              <div>
                <p class="text-sm text-muted">Onboarding</p>
                <p class="mt-1 font-semibold text-highlighted">{{ needsOnboarding ? 'Not completed' : 'Completed' }}</p>
              </div>
            </div>
          </UCard>
          <UCard variant="outline">
            <div class="flex items-start gap-3">
              <div class="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-inset ring-primary/15"><UIcon name="i-lucide-megaphone" class="size-5" /></div>
              <div>
                <p class="text-sm text-muted">Plan</p>
                <p class="mt-1 font-semibold text-highlighted">{{ profile?.plan === 'promoted' ? 'Promoted' : 'Free (onboarding)' }}</p>
              </div>
            </div>
          </UCard>
          <UCard variant="outline">
            <div class="flex items-start gap-3">
              <div class="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-inset ring-primary/15"><UIcon name="i-lucide-map-pin" class="size-5" /></div>
              <div>
                <p class="text-sm text-muted">Location</p>
                <p class="mt-1 font-semibold text-highlighted">{{ profile?.location || 'Add your location' }}</p>
              </div>
            </div>
          </UCard>
        </div>

        <UCard v-if="needsOnboarding" variant="subtle">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div class="flex items-start gap-3">
              <div class="flex size-10 shrink-0 items-center justify-center rounded-md bg-warning/10 text-warning ring-1 ring-inset ring-warning/15"><UIcon name="i-lucide-clipboard-list" class="size-5" /></div>
              <div>
                <p class="font-semibold text-highlighted">Finish setting up your business</p>
                <p class="mt-1 text-sm text-muted">Add business details, industry, location, specializations, and owner contact info. First-time onboarding is free.</p>
              </div>
            </div>
            <UButton to="/pro/onboarding" label="Start onboarding" color="primary" />
          </div>
        </UCard>

        <div class="grid gap-6 lg:grid-cols-2">
          <UCard variant="outline">
            <template #header>
              <div class="flex items-center gap-2"><UIcon name="i-lucide-building-2" class="size-4 text-primary" /><h2 class="font-semibold text-highlighted">Business profile</h2></div>
            </template>
            <dl v-if="profile" class="space-y-4 text-sm">
              <div><dt class="text-muted">Business name</dt><dd class="mt-1 font-medium text-highlighted">{{ profile.businessName }}</dd></div>
              <div><dt class="text-muted">Category</dt><dd class="mt-1 font-medium text-highlighted">{{ profile.category?.name || '—' }}</dd></div>
              <div><dt class="text-muted">Specializations</dt><dd class="mt-2 flex flex-wrap gap-2"><UBadge v-for="s in (profile.services || [])" :key="s.id" color="neutral" variant="subtle">{{ s.name }}</UBadge><span v-if="!profile.services?.length" class="text-muted">—</span></dd></div>
              <div><dt class="text-muted">Service areas</dt><dd class="mt-2 flex flex-wrap gap-2"><UBadge v-for="a in (profile.serviceAreas || [])" :key="a.id" color="neutral" variant="subtle">{{ a.name }}</UBadge><span v-if="!profile.serviceAreas?.length" class="text-muted">—</span></dd></div>
              <div><dt class="text-muted">Website</dt><dd class="mt-1 font-medium text-highlighted">{{ profile.website || '—' }}</dd></div>
            </dl>
            <p v-else class="text-sm text-muted">No business profile yet. Complete onboarding to add your details.</p>
          </UCard>

          <UCard variant="outline">
            <template #header>
              <div class="flex items-center gap-2"><UIcon name="i-lucide-user-round" class="size-4 text-primary" /><h2 class="font-semibold text-highlighted">Owner contact</h2></div>
            </template>
            <dl v-if="profile" class="space-y-4 text-sm">
              <div><dt class="text-muted">Name</dt><dd class="mt-1 font-medium text-highlighted">{{ profile.ownerName }}</dd></div>
              <div><dt class="text-muted">Email</dt><dd class="mt-1 font-medium text-highlighted">{{ profile.ownerEmail }}</dd></div>
              <div><dt class="text-muted">Phone</dt><dd class="mt-1 font-medium text-highlighted">{{ profile.ownerPhone }}</dd></div>
            </dl>
            <dl v-else class="space-y-4 text-sm">
              <div><dt class="text-muted">Account email</dt><dd class="mt-1 font-medium text-highlighted">{{ user?.email }}</dd></div>
              <div><dt class="text-muted">Name</dt><dd class="mt-1 font-medium text-highlighted">{{ user?.name || '—' }}</dd></div>
            </dl>
          </UCard>
        </div>

        <UCard variant="outline">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p class="font-semibold text-highlighted">Get more visibility</p>
              <p class="mt-1 text-sm text-muted">First-time onboarding is free. Promoted listings (ads) will be available later to boost your visibility in top results.</p>
            </div>
            <UBadge color="neutral" variant="subtle">Coming soon</UBadge>
          </div>
        </UCard>
      </template>
    </div>
  </UContainer>
</template>
