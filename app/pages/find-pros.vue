<script setup lang="ts">
import { categories } from '../data/landing'

useSeoMeta({
  title: 'Find verified local pros',
  description: 'Search verified local pros by trade, location, rating, price, and availability. Post a job and get clear itemized quotes.',
})

interface ProDirectoryItem {
  id: string
  name: string
  trade: string
  categorySlug: string
  city: string
  radius: string
  license: string
  insurance: string
  rating: number
  reviews: number
  completedJobs: number
  responseTime: string
  fastResponse: boolean
  availableThisWeek: boolean
  typicalRange: string
  specialties: string[]
}

const pros: ProDirectoryItem[] = [
  {
    id: 'apex-electrical',
    name: 'Apex Electrical & Co.',
    trade: 'Electrical',
    categorySlug: 'electrical',
    city: 'Seattle Metro',
    radius: '15 mi',
    license: 'LIC #EL-48291',
    insurance: '$2M Liability',
    rating: 4.9,
    reviews: 142,
    completedJobs: 318,
    responseTime: '~18m',
    fastResponse: true,
    availableThisWeek: true,
    typicalRange: '$280 – $2,400',
    specialties: ['200A Panels', 'EV Chargers', 'Recessed Lighting'],
  },
  {
    id: 'northstar-plumbing',
    name: 'Northstar Plumbing & Heat',
    trade: 'Plumbing',
    categorySlug: 'plumbing',
    city: 'Bellevue & Eastside',
    radius: '20 mi',
    license: 'LIC #PL-77210',
    insurance: '$2M Liability',
    rating: 4.9,
    reviews: 98,
    completedJobs: 245,
    responseTime: '~25m',
    fastResponse: true,
    availableThisWeek: true,
    typicalRange: '$190 – $1,850',
    specialties: ['Water Heaters', 'Repiping', 'Drain & Fixture'],
  },
  {
    id: 'summit-hvac',
    name: 'Summit HVAC & Air',
    trade: 'HVAC',
    categorySlug: 'hvac',
    city: 'Greater Seattle',
    radius: '25 mi',
    license: 'LIC #HV-33108',
    insurance: '$3M Liability',
    rating: 4.8,
    reviews: 214,
    completedJobs: 410,
    responseTime: '~35m',
    fastResponse: false,
    availableThisWeek: true,
    typicalRange: '$350 – $6,800',
    specialties: ['Heat Pumps', 'Ductless Mini-Split', 'Furnace Tune-up'],
  },
  {
    id: 'harbor-craft',
    name: 'Harbor Craft Painting',
    trade: 'Painting',
    categorySlug: 'painting',
    city: 'North Seattle',
    radius: '12 mi',
    license: 'LIC #PA-61904',
    insurance: '$1M Liability',
    rating: 4.9,
    reviews: 89,
    completedJobs: 176,
    responseTime: '~20m',
    fastResponse: true,
    availableThisWeek: false,
    typicalRange: '$650 – $4,200',
    specialties: ['Interior Walls', 'Cabinet Refinishing', 'Exterior Trim'],
  },
  {
    id: 'cedar-landscape',
    name: 'Cedar & Stone Landscaping',
    trade: 'Landscaping',
    categorySlug: 'landscaping',
    city: 'Kirkland & Redmond',
    radius: '18 mi',
    license: 'LIC #LA-50412',
    insurance: '$2M Liability',
    rating: 4.8,
    reviews: 76,
    completedJobs: 164,
    responseTime: '~45m',
    fastResponse: false,
    availableThisWeek: true,
    typicalRange: '$400 – $5,500',
    specialties: ['Paver Patios', 'Irrigation', 'Seasonal Cleanup'],
  },
  {
    id: 'brightspace-clean',
    name: 'BrightSpace Home Care',
    trade: 'Cleaning',
    categorySlug: 'cleaning',
    city: 'Seattle & Shoreline',
    radius: '15 mi',
    license: 'VERIFIED #CL-1182',
    insurance: '$1M Bonded',
    rating: 5.0,
    reviews: 184,
    completedJobs: 520,
    responseTime: '~12m',
    fastResponse: true,
    availableThisWeek: true,
    typicalRange: '$160 – $480',
    specialties: ['Deep Clean', 'Move-In / Move-Out', 'Recurring Care'],
  },
]

const openJobsPreview = [
  { title: 'Install Level 2 EV Charger in Garage', category: 'Electrical', budget: '$850 – $1,200', quotes: 4, posted: '18m ago' },
  { title: 'Replace 50-gal Gas Water Heater', category: 'Plumbing', budget: '$1,400 – $1,900', quotes: 3, posted: '42m ago' },
  { title: 'Repaint 3-Bedroom Interior + Trim', category: 'Painting', budget: '$2,200 – $3,000', quotes: 5, posted: '1h ago' },
]

const query = ref('')
const location = ref('')
const category = ref('all')
const appliedQuery = ref('')
const appliedLocation = ref('')
const appliedCategory = ref('all')
const onlyAvailable = ref(false)
const onlyFast = ref(false)
const viewMode = ref<'grid' | 'table'>('grid')

const categoryOptions = [
  { label: 'All categories', value: 'all' },
  ...categories.map(item => ({ label: item.name, value: item.slug })),
]

function applyFilters() {
  appliedQuery.value = query.value.trim()
  appliedLocation.value = location.value.trim()
  appliedCategory.value = category.value
}

const filteredPros = computed(() => {
  const needle = appliedQuery.value.toLowerCase()
  const locNeedle = appliedLocation.value.toLowerCase()
  return pros.filter((pro) => {
    const catOk = appliedCategory.value === 'all' || pro.categorySlug === appliedCategory.value
    const availOk = !onlyAvailable.value || pro.availableThisWeek
    const fastOk = !onlyFast.value || pro.fastResponse
    const queryOk = !needle || `${pro.name} ${pro.trade} ${pro.specialties.join(' ')}`.toLowerCase().includes(needle)
    const locOk = !locNeedle || pro.city.toLowerCase().includes(locNeedle)
    return catOk && availOk && fastOk && queryOk && locOk
  })
})

const matchingCategories = computed(() => {
  const needle = appliedQuery.value.toLowerCase()
  return categories.filter((item) => {
    const categoryMatch = appliedCategory.value === 'all' || item.slug === appliedCategory.value
    const queryMatch = !needle || `${item.name} ${item.description}`.toLowerCase().includes(needle)
    return categoryMatch && queryMatch
  })
})

function resetFilters() {
  query.value = ''
  location.value = ''
  category.value = 'all'
  appliedQuery.value = ''
  appliedLocation.value = ''
  appliedCategory.value = 'all'
  onlyAvailable.value = false
  onlyFast.value = false
}

const hasSearchFilters = computed(() => Boolean(appliedQuery.value || appliedLocation.value || appliedCategory.value !== 'all'))
const { data: realData, status: realStatus } = await useFetch<{ businesses: Array<{ id: number; name: string; description: string | null; location: string | null; logo: string | null; category: string | null; categorySlug: string | null; verificationStatus: string | null; avgRating: number | null; reviewCount: number; completedJobs: number; userId?: number }> }>('/api/businesses', {
  query: computed(() => ({
    q: appliedQuery.value || undefined,
    location: appliedLocation.value || undefined,
    category: appliedCategory.value !== 'all' ? appliedCategory.value : undefined,
  })),
  watch: [appliedQuery, appliedLocation, appliedCategory],
})
const realBusinesses = computed(() => hasSearchFilters.value ? (realData.value?.businesses ?? []) : [])
const { data: savedData, refresh: refreshSaved } = await useFetch<{ ids: number[] }>('/api/saved/ids', { default: () => ({ ids: [] }) })
const savedIds = computed(() => new Set(savedData.value?.ids ?? []))
const saving = ref<number | null>(null)
async function savePro(businessId: number) {
  saving.value = businessId
  try {
    await $fetch('/api/saved/toggle', { method: 'POST', body: { businessId } })
    await refreshSaved()
  } catch {
    await navigateTo('/login?redirect=/find-pros')
  } finally { saving.value = null }
}
</script>

<template>
    <!-- Top Architectural Header & Filter Bar -->
    <section class="relative overflow-hidden border-b border-default">
      <div class="attio-grid-bg attio-mask-radial pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
      <UContainer class="relative border-x border-default/60 py-12 md:py-16">
        <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div class="max-w-2xl">
            <p class="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-primary">
              <span class="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              Verified Marketplace Directory
            </p>
            <h1 class="mt-3 text-balance text-3xl font-semibold tracking-[-0.03em] text-highlighted sm:text-5xl">
              Find the right pro for the job.
            </h1>
            <p class="mt-3 text-pretty text-base leading-relaxed text-muted">
              Browse license-checked local pros or post your job once to receive 3–5 itemized quotes side-by-side.
            </p>
          </div>

          <div class="flex shrink-0 flex-wrap items-center gap-3">
            <UButton
              to="/post-job"
              label="Post a Job for Quotes"
              icon="i-lucide-file-text"
              variant="solid"
              size="lg"
            />
          </div>
        </div>

        <!-- Search & Filter Workspace Card -->
        <div class="mt-8 rounded-xl border border-default bg-default p-4 shadow-xs sm:p-5">
          <UForm class="grid grid-cols-1 gap-3 md:grid-cols-[1.2fr_1fr_13rem_auto]" @submit.prevent="applyFilters">
            <UFormField label="What do you need?" class="w-full">
              <UInput
                v-model="query"
                name="query"
                placeholder="e.g. EV charger, water heater, repaint"
                icon="i-lucide-search"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Location" class="w-full">
              <UInput
                v-model="location"
                name="location"
                placeholder="City, ZIP, or metro"
                icon="i-lucide-map-pin"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Trade" class="w-full">
              <USelect
                v-model="category"
                name="category"
                :items="categoryOptions"
                value-key="value"
                class="w-full"
              />
            </UFormField>
            <UButton
              type="submit"
              label="Search"
              variant="solid"
              icon="i-lucide-search"
              class="self-end"
            />
          </UForm>

          <!-- Quick Filter Pills + View Switcher -->
          <div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-default pt-3.5">
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors"
                :class="onlyAvailable
                  ? 'border-primary/40 bg-primary/10 text-primary'
                  : 'border-default bg-default text-muted hover:text-highlighted'"
                @click="onlyAvailable = !onlyAvailable"
              >
                <UIcon name="i-lucide-calendar-check" class="size-3.5" aria-hidden="true" />
                <span>Available this week</span>
              </button>
              <button
                type="button"
                class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors"
                :class="onlyFast
                  ? 'border-primary/40 bg-primary/10 text-primary'
                  : 'border-default bg-default text-muted hover:text-highlighted'"
                @click="onlyFast = !onlyFast"
              >
                <UIcon name="i-lucide-zap" class="size-3.5" aria-hidden="true" />
                <span>Fast response (&lt; 30m)</span>
              </button>
              <button
                v-if="query || location || category !== 'all' || onlyAvailable || onlyFast || appliedQuery || appliedLocation || appliedCategory !== 'all'"
                type="button"
                class="px-2 py-1 text-xs font-medium text-muted hover:text-highlighted"
                @click="resetFilters"
              >
                Reset
              </button>
            </div>

            <div class="flex items-center gap-1 rounded-lg border border-default bg-muted/30 p-0.5">
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
                :class="viewMode === 'grid' ? 'bg-default text-highlighted shadow-2xs' : 'text-muted hover:text-highlighted'"
                @click="viewMode = 'grid'"
              >
                <UIcon name="i-lucide-layout-grid" class="size-3.5" aria-hidden="true" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
                :class="viewMode === 'table' ? 'bg-default text-highlighted shadow-2xs' : 'text-muted hover:text-highlighted'"
                @click="viewMode = 'table'"
              >
                <UIcon name="i-lucide-table-2" class="size-3.5" aria-hidden="true" />
                <span>Table</span>
              </button>
            </div>
          </div>
        </div>
      </UContainer>
    </section>

    <section class="border-b border-default bg-default">
      <UContainer class="max-w-7xl py-8 sm:py-10">
        <div class="flex items-end justify-between gap-4">
          <div>
            <p class="text-sm font-semibold text-primary">Live on LocalPro</p>
            <h2 class="mt-1 text-2xl font-bold tracking-tight text-highlighted">Pros on LocalPro</h2>
            <p class="mt-2 text-sm text-muted">Search by service, trade, or location to find matching pros.</p>
          </div>
        </div>

        <div v-if="!hasSearchFilters" class="mt-6 rounded-xl border border-dashed border-default bg-muted/10 p-6 text-center">
          <UIcon name="i-lucide-search" class="mx-auto size-8 text-muted" aria-hidden="true" />
          <p class="mt-3 text-sm font-medium text-highlighted">Search to see matching pros</p>
          <p class="mt-1 text-sm text-muted">Enter a service, location, or choose a trade filter, then press Search.</p>
        </div>

        <div v-else-if="realStatus === 'pending'" class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <USkeleton v-for="n in 6" :key="n" class="h-44 w-full rounded-xl" />
        </div>

        <div v-else-if="realBusinesses.length" class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <UCard v-for="biz in realBusinesses" :key="biz.id" variant="outline" :ui="{ body: 'p-4 sm:p-5' }">
            <div class="flex items-start gap-3">
              <UAvatar :src="biz.logo || undefined" :alt="biz.name" size="md" />
              <div class="min-w-0 flex-1">
                <p class="truncate font-semibold text-highlighted">{{ biz.name }}</p>
                <p class="mt-0.5 truncate text-sm text-muted">{{ biz.category || 'Service provider' }}<span v-if="biz.location"> · {{ biz.location }}</span></p>
              </div>
            </div>
            <p v-if="biz.description" class="mt-3 line-clamp-2 text-sm text-muted">{{ biz.description }}</p>
            <div class="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
              <span v-if="biz.avgRating" class="font-medium text-highlighted">{{ Number(biz.avgRating).toFixed(1) }} ★</span>
              <span>{{ biz.reviewCount || 0 }} review{{ (biz.reviewCount || 0) === 1 ? '' : 's' }}</span>
              <span>· {{ biz.completedJobs || 0 }} completed</span>
              <UBadge v-if="biz.verificationStatus === 'verified'" color="success" variant="subtle" size="xs">Verified</UBadge>
            </div>
            <div class="mt-4 flex flex-wrap items-center gap-2">
              <UButton :to="`/pros/${biz.id}`" size="xs" color="primary" variant="soft" label="View profile" />
              <UButton :to="`/post-job?requestedBusinessId=${biz.id}&category=${biz.categorySlug || ''}&proName=${encodeURIComponent(biz.name)}`" size="xs" color="neutral" variant="outline" label="Request quote" icon="i-lucide-file-text" />
              <UButton size="xs" :color="savedIds.has(biz.id) ? 'primary' : 'neutral'" variant="ghost" icon="i-lucide-heart" :label="savedIds.has(biz.id) ? 'Saved' : 'Save'" :loading="saving === biz.id" @click="savePro(biz.id)" />
            </div>
          </UCard>
        </div>

        <UEmpty
          v-else
          class="mt-6"
          icon="i-lucide-search-x"
          title="No matching pros found"
          description="Try a different service, location, or trade filter."
          :actions="[{ label: 'Clear filters', color: 'neutral', variant: 'subtle', onClick: resetFilters }]"
        />
      </UContainer>
    </section>

    <!-- Verified Pros Directory Results -->
    <UContainer class="border-x border-default/60 py-12">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-xl font-semibold tracking-tight text-highlighted">
            Verified service providers
          </h2>
          <p class="mt-1 text-sm text-muted">
            Showing {{ filteredPros.length }} of {{ pros.length }} featured verified pros · License &amp; insurance checked
          </p>
        </div>
        <NuxtLink to="/post-job" class="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
          <span>Post once &amp; invite all matching pros</span>
          <UIcon name="i-lucide-arrow-right" class="size-4" aria-hidden="true" />
        </NuxtLink>
      </div>

      <!-- Card Grid View -->
      <div v-if="viewMode === 'grid' && filteredPros.length" class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="pro in filteredPros"
          :key="pro.id"
          class="flex flex-col justify-between rounded-xl border border-default bg-default p-5 transition-[border-color,box-shadow] hover:border-accented hover:shadow-xs"
        >
          <div>
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <span class="flex size-10 shrink-0 items-center justify-center rounded-lg border border-default bg-muted/40 text-xs font-semibold text-highlighted">
                  {{ pro.name.slice(0, 2).toUpperCase() }}
                </span>
                <div class="min-w-0">
                  <h3 class="truncate text-sm font-semibold text-highlighted">{{ pro.name }}</h3>
                  <p class="text-xs text-muted">{{ pro.trade }} · {{ pro.city }}</p>
                </div>
              </div>
              <span class="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                <UIcon name="i-lucide-badge-check" class="size-3" aria-hidden="true" />
                Verified
              </span>
            </div>

            <div class="mt-4 flex flex-wrap gap-1.5">
              <span
                v-for="tag in pro.specialties"
                :key="tag"
                class="rounded-md border border-default bg-muted/30 px-2 py-0.5 text-[11px] text-muted"
              >
                {{ tag }}
              </span>
            </div>

            <div class="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-default bg-muted/20 p-2.5 text-xs">
              <div>
                <p class="text-[11px] font-medium text-muted">Rating</p>
                <p class="mt-0.5 font-semibold tabular-nums text-highlighted">★ {{ pro.rating }}</p>
              </div>
              <div>
                <p class="text-[11px] font-medium text-muted">Response</p>
                <p class="mt-0.5 font-semibold tabular-nums text-highlighted">{{ pro.responseTime }}</p>
              </div>
              <div>
                <p class="text-[11px] font-medium text-muted">Jobs done</p>
                <p class="mt-0.5 font-semibold tabular-nums text-highlighted">{{ pro.completedJobs }}</p>
              </div>
            </div>
          </div>

          <div class="mt-5 flex items-center justify-between gap-3 border-t border-default pt-4">
            <div>
              <p class="text-[11px] font-medium text-muted">Typical quote</p>
              <p class="text-xs font-semibold tabular-nums text-highlighted">{{ pro.typicalRange }}</p>
            </div>
            <UButton
              :to="`/post-job?category=${pro.categorySlug}`"
              label="Request quote"
              color="neutral"
              variant="outline"
              size="sm"
              trailing-icon="i-lucide-arrow-right"
            />
          </div>
        </div>
      </div>

      <!-- Table View (Attio data-dense style) -->
      <div v-else-if="viewMode === 'table' && filteredPros.length" class="mt-6 overflow-x-auto rounded-xl border border-default bg-default">
        <table class="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr class="border-b border-default bg-muted/20 text-xs font-medium text-muted">
              <th class="px-4 py-3 font-medium">Business</th>
              <th class="px-4 py-3 font-medium">Credentials</th>
              <th class="px-4 py-3 font-medium">Area</th>
              <th class="px-4 py-3 font-medium">Typical Quote</th>
              <th class="px-4 py-3 font-medium">Response</th>
              <th class="px-4 py-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            <tr v-for="pro in filteredPros" :key="pro.id" class="hover:bg-muted/20">
              <td class="px-4 py-3.5">
                <p class="font-medium text-highlighted">{{ pro.name }}</p>
                <p class="text-xs text-muted">{{ pro.trade }} · ★ {{ pro.rating }} ({{ pro.reviews }})</p>
              </td>
              <td class="px-4 py-3.5 text-xs text-muted">
                {{ pro.license }} · {{ pro.insurance }}
              </td>
              <td class="px-4 py-3.5 text-xs text-muted">
                {{ pro.city }} ({{ pro.radius }})
              </td>
              <td class="px-4 py-3.5 text-xs font-semibold tabular-nums text-highlighted">
                {{ pro.typicalRange }}
              </td>
              <td class="px-4 py-3.5 text-xs font-medium tabular-nums text-highlighted">
                {{ pro.responseTime }}
              </td>
              <td class="px-4 py-3.5 text-right">
                <UButton
                  :to="`/post-job?category=${pro.categorySlug}`"
                  label="Invite"
                  color="neutral"
                  variant="outline"
                  size="xs"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <UEmpty
        v-else
        icon="i-lucide-search-x"
        title="No matching pros"
        description="Try clearing a filter or posting your job so matching pros can quote you directly."
        :actions="[
          { label: 'Reset filters', color: 'neutral', variant: 'outline', onClick: resetFilters },
          { label: 'Post a job', color: 'primary', to: '/post-job' },
        ]"
        class="mt-6"
      />

      <!-- Live Marketplace Pulse: Jobs Open for Quotes -->
      <div class="mt-14 rounded-xl border border-default bg-muted/20 p-6">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p class="text-xs font-medium uppercase tracking-wider text-primary">Live Marketplace Activity</p>
            <h2 class="mt-1 text-lg font-semibold tracking-tight text-highlighted">
              Jobs currently receiving pro quotes
            </h2>
          </div>
          <UButton
            to="/post-job"
            label="Post your job"
            variant="solid"
            size="sm"
            class="self-start"
          />
        </div>

        <div class="mt-5 grid gap-3 md:grid-cols-3">
          <div
            v-for="job in openJobsPreview"
            :key="job.title"
            class="rounded-lg border border-default bg-default p-4"
          >
            <div class="flex items-center justify-between text-xs text-muted">
              <span>{{ job.category }}</span>
              <span>{{ job.posted }}</span>
            </div>
            <p class="mt-2 text-sm font-medium text-highlighted">{{ job.title }}</p>
            <div class="mt-3 flex items-center justify-between border-t border-default pt-2.5 text-xs tabular-nums">
              <span class="text-highlighted">{{ job.budget }}</span>
              <span class="text-emerald-600 dark:text-emerald-400">{{ job.quotes }} quotes in</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Trade Categories Quick Directory -->
      <section class="mt-14" aria-labelledby="categories-heading">
        <div class="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 id="categories-heading" class="text-xl font-semibold tracking-tight text-highlighted">Browse by trade</h2>
            <p class="mt-1 text-sm text-muted">Explore verification standards and typical project scopes per category.</p>
          </div>
          <UButton to="/categories" label="All categories" variant="ghost" color="neutral" trailing-icon="i-lucide-arrow-right" />
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <NuxtLink
            v-for="item in matchingCategories.slice(0, 8)"
            :key="item.slug"
            :to="`/categories/${item.slug}`"
            class="group flex items-start gap-3 rounded-xl border border-default bg-default p-4 transition-colors hover:border-accented"
          >
            <span class="flex size-8 shrink-0 items-center justify-center rounded-md border border-default bg-muted/40 text-highlighted group-hover:text-primary">
              <UIcon :name="item.icon" class="size-4" aria-hidden="true" />
            </span>
            <div class="min-w-0">
              <h3 class="text-sm font-semibold text-highlighted">{{ item.name }}</h3>
              <p class="mt-0.5 line-clamp-2 text-xs text-muted">{{ item.description }}</p>
            </div>
          </NuxtLink>
        </div>
      </section>
    </UContainer>
  </div>
</template>
