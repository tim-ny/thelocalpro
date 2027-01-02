<script setup lang="ts">
const route = useRoute()
const id = computed(() => String(route.params.id || ''))
const { data, pending, error } = await useFetch(() => `/api/businesses/${id.value}`)

type Biz = { id:number; slug?:string|null; name:string; description:string|null; location:string|null; logo:string|null; coverImage?:string|null; website?:string|null; businessEmail?:string|null; phone?:string|null; yearsExperience:number|null; serviceRadiusKm:number|null; category:string|null; verificationStatus?: string | null; backgroundCheckStatus?: string | null; licenseNumber?: string | null; insuranceProvider?: string | null; serviceNames?: string[]; completedJobs?: number; avgRating:number|null; reviewCount:number; reviews:Array<{id:number; rating:number; comment:string|null; createdAt:string; customerName:string|null}> }
const biz = computed(() => (data.value as { business?: Biz } | null)?.business)
useSeoMeta({
  title: () => biz.value?.name ? `${biz.value.name} | LocalPro` : 'Pro profile | LocalPro',
  description: () => biz.value?.description || 'View service provider profile on LocalPro.',
})

const saving = ref(false)
const { data: savedData, refresh: refreshSaved } = await useFetch<{ ids: number[] }>('/api/saved/ids', { default: () => ({ ids: [] }) })
const saved = computed(() => biz.value?.id ? (savedData.value?.ids ?? []).includes(biz.value.id) : false)
async function toggleSave() {
  if (!biz.value?.id) return
  saving.value = true
  try {
    await $fetch<{ saved: boolean }>('/api/saved/toggle', { method: 'POST', body: { businessId: biz.value.id } })
    await refreshSaved()
  } catch {
    await navigateTo('/login?redirect=' + encodeURIComponent(route.fullPath))
  } finally { saving.value = false }
}

function stars(n: number) { return '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n)) }
const contactOpen = ref(false)
</script>

<template>
  <div class="bg-default">
    <UContainer class="max-w-6xl py-6 sm:py-8">
      <UButton to="/find-pros" color="neutral" variant="ghost" icon="i-lucide-arrow-left" label="Back to pros" class="mb-4" />

      <UAlert v-if="error" color="error" variant="subtle" title="Could not load profile" :description="error.message" />
      <div v-else-if="pending" class="space-y-4"><USkeleton class="h-56 w-full rounded-2xl" /><USkeleton class="h-40 w-full" /></div>

      <template v-else-if="biz">
        <div class="overflow-hidden rounded-2xl border border-default bg-default shadow-sm">
          <div class="relative h-44 sm:h-64 bg-gradient-to-r from-primary/20 via-primary/10 to-emerald-100 dark:to-emerald-950/30">
            <img v-if="biz.coverImage" :src="biz.coverImage" :alt="`${biz.name} cover`" class="absolute inset-0 h-full w-full object-cover">
            <div class="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent"></div>
          </div>

          <div class="px-4 pb-5 sm:px-6 sm:pb-6">
            <div class="-mt-10 sm:-mt-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div class="flex items-end gap-4">
                <UAvatar :src="biz.logo || undefined" :alt="biz.name" size="3xl" class="ring-4 ring-default bg-default" />
                <div class="pb-1 min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-highlighted">{{ biz.name }}</h1>
                    <UBadge v-if="biz.verificationStatus === 'verified'" color="success" variant="subtle" size="sm">Verified</UBadge>
                    <UBadge v-else-if="biz.verificationStatus === 'pending'" color="warning" variant="subtle" size="sm">Verification pending</UBadge>
                  </div>
                  <p class="mt-1 text-sm text-muted">{{ biz.category || 'Service provider' }}<span v-if="biz.location"> · {{ biz.location }}</span></p>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <UButton label="Contact" icon="i-lucide-message-square" color="primary" @click="contactOpen = true" />
                <UButton :label="saved ? 'Saved' : 'Save pro'" icon="i-lucide-heart" :color="saved ? 'primary' : 'neutral'" :variant="saved ? 'soft' : 'outline'" :loading="saving" @click="toggleSave" />
                <UButton :to="`/post-job?requestedBusinessId=${biz.id}&category=${biz.categorySlug || ''}&proName=${encodeURIComponent(biz.name)}`" label="Request quote" color="neutral" variant="outline" icon="i-lucide-file-text" />
              </div>
            </div>

            <div class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div class="rounded-xl border border-default bg-muted/10 p-4">
                <p class="text-xs text-muted">Rating</p>
                <p class="mt-1 text-lg font-semibold text-highlighted">{{ biz.avgRating ? Number(biz.avgRating).toFixed(1) + ' ★' : 'No ratings yet' }}</p>
                <p class="text-xs text-muted">{{ biz.reviewCount || 0 }} review{{ (biz.reviewCount || 0) === 1 ? '' : 's' }}</p>
              </div>
              <div class="rounded-xl border border-default bg-muted/10 p-4">
                <p class="text-xs text-muted">Completed jobs</p>
                <p class="mt-1 text-lg font-semibold text-highlighted">{{ biz.completedJobs || 0 }}</p>
                <p class="text-xs text-muted">on LocalPro</p>
              </div>
              <div class="rounded-xl border border-default bg-muted/10 p-4">
                <p class="text-xs text-muted">Experience</p>
                <p class="mt-1 text-lg font-semibold text-highlighted">{{ biz.yearsExperience ? `${biz.yearsExperience} yrs` : '—' }}</p>
                <p class="text-xs text-muted">in business</p>
              </div>
              <div class="rounded-xl border border-default bg-muted/10 p-4">
                <p class="text-xs text-muted">Service area</p>
                <p class="mt-1 text-lg font-semibold text-highlighted">{{ biz.serviceRadiusKm ? `${biz.serviceRadiusKm} km` : 'Local' }}</p>
                <p class="text-xs text-muted truncate">{{ biz.location || 'Location not set' }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <div class="space-y-6">
            <UCard variant="outline">
              <template #header><h2 class="font-semibold text-highlighted">About</h2></template>
              <p class="text-sm leading-relaxed text-muted whitespace-pre-wrap">{{ biz.description || 'This business hasn’t added a description yet.' }}</p>
              <div class="mt-4 flex flex-wrap gap-2">
                <UBadge v-if="biz.licenseNumber" color="neutral" variant="subtle" size="sm" icon="i-lucide-badge-check">License on file</UBadge>
                <UBadge v-if="biz.insuranceProvider" color="neutral" variant="subtle" size="sm" icon="i-lucide-shield-check">Insurance on file</UBadge>
                <UBadge v-if="biz.backgroundCheckStatus === 'passed'" color="success" variant="subtle" size="sm" icon="i-lucide-user-check">Background check passed</UBadge>
              </div>
            </UCard>

            <UCard variant="outline">
              <template #header>
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <h2 class="font-semibold text-highlighted">Reviews</h2>
                    <p class="mt-1 text-xs text-muted">Reviews from completed jobs on LocalPro.</p>
                  </div>
                  <UBadge color="neutral" variant="subtle">{{ biz.reviewCount || 0 }}</UBadge>
                </div>
              </template>
              <UEmpty v-if="!biz.reviews?.length" icon="i-lucide-star" title="No reviews yet" description="Completed job reviews will appear here." />
              <ul v-else class="divide-y divide-default">
                <li v-for="r in biz.reviews" :key="r.id" class="py-4">
                  <div class="flex items-start justify-between gap-3">
                    <div>
                      <p class="text-sm font-medium text-highlighted">{{ r.customerName || 'Customer' }}</p>
                      <p class="mt-0.5 text-amber-500 text-sm" aria-label="Rating">{{ stars(r.rating) }}</p>
                    </div>
                    <p class="text-xs text-muted">{{ new Date(r.createdAt).toLocaleDateString() }}</p>
                  </div>
                  <p v-if="r.comment" class="mt-2 text-sm text-muted">{{ r.comment }}</p>
                </li>
              </ul>
            </UCard>
          </div>

          <div class="space-y-6">
            <UCard variant="outline">
              <template #header><h2 class="font-semibold text-highlighted">Services</h2></template>
              <div v-if="biz.serviceNames?.length" class="flex flex-wrap gap-2">
                <UBadge v-for="svc in biz.serviceNames" :key="svc" color="neutral" variant="outline" size="sm">{{ svc }}</UBadge>
              </div>
              <p v-else class="text-sm text-muted">No services listed yet.</p>
            </UCard>

            <UCard variant="outline">
              <template #header><h2 class="font-semibold text-highlighted">Contact</h2></template>
              <div class="space-y-3">
                <UButton v-if="biz.businessEmail" :to="`mailto:${biz.businessEmail}`" icon="i-lucide-mail" color="neutral" variant="outline" block :label="biz.businessEmail" class="justify-start" />
                <UButton v-if="biz.phone" :to="`tel:${biz.phone}`" icon="i-lucide-phone" color="neutral" variant="outline" block :label="biz.phone" class="justify-start" />
                <UButton v-if="biz.website" :to="biz.website" target="_blank" external icon="i-lucide-globe" color="neutral" variant="outline" block label="Visit website" class="justify-start" />
                <UButton :to="`/post-job?requestedBusinessId=${biz.id}&category=${biz.categorySlug || ''}&proName=${encodeURIComponent(biz.name)}`" icon="i-lucide-file-text" color="primary" block label="Request a quote" />
                <p v-if="!biz.businessEmail && !biz.phone && !biz.website" class="text-sm text-muted">Contact details are not public yet. You can request a quote to start a conversation.</p>
              </div>
            </UCard>

            <UCard variant="outline">
              <template #header><h2 class="font-semibold text-highlighted">Portfolio highlights</h2></template>
              <ul class="space-y-3 text-sm">
                <li class="flex items-center justify-between gap-3"><span class="text-muted">Completed jobs</span><span class="font-medium text-highlighted">{{ biz.completedJobs || 0 }}</span></li>
                <li class="flex items-center justify-between gap-3"><span class="text-muted">Reviews</span><span class="font-medium text-highlighted">{{ biz.reviewCount || 0 }}</span></li>
                <li class="flex items-center justify-between gap-3"><span class="text-muted">Average rating</span><span class="font-medium text-highlighted">{{ biz.avgRating ? Number(biz.avgRating).toFixed(1) + ' / 5' : '—' }}</span></li>
                <li class="flex items-center justify-between gap-3"><span class="text-muted">Category</span><span class="font-medium text-highlighted">{{ biz.category || '—' }}</span></li>
              </ul>
            </UCard>
          </div>
        </div>

        <UModal v-model:open="contactOpen" title="Contact business">
          <template #body>
            <div class="space-y-3">
              <p class="text-sm text-muted">Reach out to {{ biz.name }} directly or request a quote through LocalPro.</p>
              <UButton v-if="biz.businessEmail" :to="`mailto:${biz.businessEmail}`" icon="i-lucide-mail" color="neutral" variant="outline" block :label="`Email: ${biz.businessEmail}`" />
              <UButton v-if="biz.phone" :to="`tel:${biz.phone}`" icon="i-lucide-phone" color="neutral" variant="outline" block :label="`Call: ${biz.phone}`" />
              <UButton v-if="biz.website" :to="biz.website" target="_blank" external icon="i-lucide-globe" color="neutral" variant="outline" block label="Visit website" />
              <UButton :to="`/post-job?requestedBusinessId=${biz.id}&category=${biz.categorySlug || ''}&proName=${encodeURIComponent(biz.name)}`" icon="i-lucide-file-text" color="primary" block label="Request a quote on LocalPro" />
            </div>
          </template>
        </UModal>
      </template>
    </UContainer>
  </div>
</template>
