<script setup lang="ts">
import { categories } from '../../data/landing'

useSeoMeta({
  title: 'Service categories',
  description: 'Browse verified local pros by home service category, including plumbing, electrical, HVAC, landscaping, painting, roofing, cleaning, flooring, kitchen and bath, and more.',
})

type TradeGroup = 'all' | 'systems' | 'interior' | 'exterior'

const query = ref('')
const activeGroup = ref<TradeGroup>('all')

const groupMap: Record<string, TradeGroup> = {
  plumbing: 'systems',
  electrical: 'systems',
  hvac: 'systems',
  painting: 'interior',
  cleaning: 'interior',
  carpentry: 'interior',
  flooring: 'interior',
  'kitchen-bath': 'interior',
  handyman: 'interior',
  moving: 'interior',
  landscaping: 'exterior',
  roofing: 'exterior',
}

const groups: { id: TradeGroup, label: string }[] = [
  { id: 'all', label: 'All trades' },
  { id: 'systems', label: 'Systems & Mechanical' },
  { id: 'interior', label: 'Interior & Remodel' },
  { id: 'exterior', label: 'Exterior & Grounds' },
]

const filteredCategories = computed(() => {
  const needle = query.value.trim().toLowerCase()
  return categories.filter((item) => {
    const groupOk = activeGroup.value === 'all' || groupMap[item.slug] === activeGroup.value
    const queryOk = !needle || `${item.name} ${item.description}`.toLowerCase().includes(needle)
    return groupOk && queryOk
  })
})
</script>

<template>
  <div class="border-b border-default bg-default">
    <section class="relative overflow-hidden border-b border-default">
      <div class="attio-grid-bg attio-mask-radial pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
      <UContainer class="relative border-x border-default/60 py-12 md:py-16">
        <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div class="max-w-2xl">
            <p class="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
              <span class="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              Trade Directory
            </p>
            <h1 class="mt-3 text-balance text-3xl font-semibold tracking-[-0.03em] text-highlighted sm:text-5xl">
              Every trade. Verified. Nearby.
            </h1>
            <p class="mt-3 text-pretty text-base leading-relaxed text-muted">
              Pick a category to inspect verification standards, sample quote breakdowns, and post your project to matching local pros.
            </p>
          </div>

          <div class="flex shrink-0 flex-wrap gap-3">
            <UButton
              to="/post-job"
              label="Post a Job"
              icon="i-lucide-file-text"
              color="primary"
              variant="solid"
              size="lg"
            />
            <UButton
              to="/find-pros"
              label="Browse Pros"
              icon="i-lucide-search"
              color="neutral"
              variant="outline"
              size="lg"
              class="bg-default"
            />
          </div>
        </div>

        <!-- Stats + Filter Toolbar -->
        <div class="mt-8 grid gap-4 rounded-xl border border-default bg-default p-4 shadow-xs lg:grid-cols-[1fr_auto] lg:items-center">
          <div class="flex flex-wrap items-center gap-2">
            <button
              v-for="group in groups"
              :key="group.id"
              type="button"
              class="rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
              :class="activeGroup === group.id
                ? 'border-primary bg-primary text-inverted'
                : 'border-default bg-default text-muted hover:text-highlighted'"
              @click="activeGroup = group.id"
            >
              {{ group.label }}
            </button>
          </div>

          <UInput
            v-model="query"
            name="category-search"
            placeholder="Filter trades (e.g. plumbing, roof, paint)"
            icon="i-lucide-search"
            class="w-full lg:w-72"
          />
        </div>
      </UContainer>
    </section>

    <UContainer class="border-x border-default/60 py-12">
      <div class="mb-6 flex items-center justify-between font-mono text-xs text-muted">
        <span>Showing {{ filteredCategories.length }} of {{ categories.length }} trade categories</span>
        <span>All categories include license &amp; escrow support</span>
      </div>

      <div v-if="filteredCategories.length" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <LandingCategoryCard
          v-for="item in filteredCategories"
          :key="item.slug"
          :category="item"
        />
      </div>

      <UEmpty
        v-else
        icon="i-lucide-search-x"
        title="No categories match"
        description="Try “plumbing”, “outdoor”, “cleaning”, or clear your search."
        :actions="[{ label: 'Clear filters', color: 'neutral', variant: 'outline', onClick: () => { query=''; activeGroup='all' } }]"
        class="mt-8"
      />

      <!-- Custom Job CTA -->
      <div class="mt-14 flex flex-col justify-between gap-6 rounded-xl border border-default bg-muted/20 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <p class="font-mono text-[11px] uppercase tracking-wider text-primary">Custom Scope</p>
          <h2 class="mt-1 text-lg font-semibold tracking-tight text-highlighted">
            Need help across multiple trades?
          </h2>
          <p class="mt-1 max-w-xl text-sm text-muted">
            Post your project with photos and a target budget—we’ll route it to verified pros who handle the full scope.
          </p>
        </div>
        <UButton
          to="/post-job"
          label="Post a project"
          icon="i-lucide-arrow-right"
          trailing
          color="primary"
          variant="solid"
          size="lg"
          class="shrink-0"
        />
      </div>
    </UContainer>
  </div>
</template>
