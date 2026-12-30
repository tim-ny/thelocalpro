<script setup lang="ts">
const route = useRoute()
const id = computed(() => String(route.params.id || ''))
const { data, pending, error } = await useFetch(() => `/api/businesses/${id.value}`)

type Biz = { id:number; name:string; description:string|null; location:string|null; logo:string|null; website:string|null; yearsExperience:number|null; serviceRadiusKm:number|null; category:string|null; verificationStatus?: string | null; backgroundCheckStatus?: string | null; licenseNumber?: string | null; insuranceProvider?: string | null; serviceNames?: string[]; completedJobs?: number; avgRating:number|null; reviewCount:number; reviews:Array<{id:number; rating:number; comment:string|null; createdAt:string; customerName:string|null}> }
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
  } finally {
    saving.value = false
  }
}

function stars(n: number) { return '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n)) }
</script>

<template>
  <UContainer class="max-w-5xl py-8 sm:py-10">
    <UButton to="/find-pros" color="neutral" variant="ghost" icon="i-lucide-arrow-left" label="Back to pros" class="mb-4" />

    <UAlert v-if="error" color="error" variant="subtle" title="Could not load profile" :description="error.message" />
    <div v-else-if="pending" class="space-y-4"><USkeleton class="h-28 w-full" /><USkeleton class="h-40 w-full" /></div>

    <template v-else-if="biz">
      <UCard variant="outline" :ui="{ body: 'p-5 sm:p-6' }">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start">
          <UAvatar :src="biz.logo || undefined" :alt="biz.name" size="xl" />
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-start gap-3">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <h1 class="text-2xl font-bold tracking-tight text-highlighted">{{ biz.name }}</h1>
                  <UBadge v-if="biz.verificationStatus === 'verified'" color="success" variant="subtle" size="xs">Verified</UBadge>
                  <UBadge v-else-if="biz.verificationStatus === 'pending'" color="warning" variant="subtle" size="xs">Verification pending</UBadge>
                </div>
                <p class="mt-1 text-sm text-muted">{{ biz.category || 'Service provider' }}<span v-if="biz.location"> · {{ biz.location }}</span></p>
              </div>
              <div class="ml-auto flex items-center gap-2">
                <UButton :label="saved ? 'Saved' : 'Save pro'" icon="i-lucide-heart" :color="saved ? 'primary' : 'neutral'" :variant="saved ? 'soft' : 'outline'" size="sm" :loading="saving" @click="toggleSave" />
                <UButton to="/post-job" label="Post a job" color="primary" size="sm" />
              </div>
            </div>

            <div class="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <span v-if="biz.avgRating" class="font-medium text-highlighted">{{ Number(biz.avgRating).toFixed(1) }} <span class="text-amber-500">{{ stars(Number(biz.avgRating)) }}</span></span>
              <span class="text-muted">{{ biz.reviewCount || 0 }} review{{ (biz.reviewCount || 0) === 1 ? '' : 's' }}</span>
              <span class="text-muted">{{ biz.completedJobs || 0 }} completed job{{ (biz.completedJobs || 0) === 1 ? '' : 's' }}</span>
              <span v-if="biz.yearsExperience" class="text-muted">{{ biz.yearsExperience }} yrs experience</span>
              <span v-if="biz.serviceRadiusKm" class="text-muted">Serves within {{ biz.serviceRadiusKm }} km</span>
            </div>

            <div class="mt-3 flex flex-wrap gap-2">
              <UBadge v-if="biz.licenseNumber" color="neutral" variant="subtle" size="xs" icon="i-lucide-badge-check">License on file</UBadge>
              <UBadge v-if="biz.insuranceProvider" color="neutral" variant="subtle" size="xs" icon="i-lucide-shield-check">Insurance on file</UBadge>
              <UBadge v-if="biz.backgroundCheckStatus === 'passed'" color="success" variant="subtle" size="xs" icon="i-lucide-user-check">Background check passed</UBadge>
            </div>

            <p v-if="biz.description" class="mt-4 text-sm leading-relaxed text-muted">{{ biz.description }}</p>
            <p v-else class="mt-4 text-sm text-muted">This business hasn’t added a description yet.</p>

            <div v-if="biz.serviceNames?.length" class="mt-4">
              <p class="text-xs font-medium text-muted mb-2">Services</p>
              <div class="flex flex-wrap gap-2">
                <UBadge v-for="svc in biz.serviceNames" :key="svc" color="neutral" variant="outline" size="xs">{{ svc }}</UBadge>
              </div>
            </div>

            <div class="mt-4 flex flex-wrap gap-2">
              <UButton v-if="biz.website" :to="biz.website" target="_blank" external color="neutral" variant="ghost" size="xs" icon="i-lucide-globe" label="Website" />
              <UButton :to="`/support?category=safety&subject=${encodeURIComponent('Report business: ' + biz.name)}`" color="neutral" variant="ghost" size="xs" icon="i-lucide-flag" label="Report" />
            </div>
          </div>
        </div>
      </UCard>

      <UCard class="mt-6" variant="outline">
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
    </template>
  </UContainer>
</template>
