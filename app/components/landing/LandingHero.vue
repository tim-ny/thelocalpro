<script setup lang="ts">
import { heroContent } from '../../data/landing'

type WorkspaceView = 'quotes' | 'directory' | 'escrow'

const activeView = ref<WorkspaceView>('quotes')

const views: { id: WorkspaceView, label: string, icon: string }[] = [
  { id: 'quotes', label: 'Quote Matrix', icon: 'i-lucide-table-2' },
  { id: 'directory', label: 'Verified Pros', icon: 'i-lucide-users' },
  { id: 'escrow', label: 'Escrow Ledger', icon: 'i-lucide-shield-check' },
]

const quoteRows = [
  {
    pro: 'Apex Electrical & Co.',
    trade: 'Electrical',
    license: 'LIC #EL-48291',
    status: 'Quote Ready',
    statusClass: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    estimate: '$1,380',
    timeline: '2 days',
    rating: '4.9 (142)',
  },
  {
    pro: 'Harbor Craft Builders',
    trade: 'Electrical + Drywall',
    license: 'LIC #GC-91044',
    status: 'Available Tue',
    statusClass: 'border-blue-500/25 bg-blue-500/10 text-blue-700 dark:text-blue-300',
    estimate: '$1,450',
    timeline: '2–3 days',
    rating: '4.9 (89)',
  },
  {
    pro: 'Northstar Home Systems',
    trade: 'Panel & EV',
    license: 'LIC #EL-33108',
    status: 'In Review',
    statusClass: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    estimate: '$1,620',
    timeline: '1 day',
    rating: '4.8 (214)',
  },
]

const directoryCards = [
  { name: 'Apex Electrical & Co.', area: 'Within 8 mi', badge: 'Licensed · $2M Insured', score: '4.9', jobs: '142 completed' },
  { name: 'Northstar Plumbing', area: 'Within 5 mi', badge: 'Background Checked', score: '4.9', jobs: '98 completed' },
  { name: 'Summit HVAC & Air', area: 'Within 12 mi', badge: 'Master Tech Certified', score: '4.8', jobs: '215 completed' },
]

const escrowMilestones = [
  { step: '01', title: 'Deposit funded into escrow', amount: '$450.00', status: 'Secured', tone: 'text-emerald-600 dark:text-emerald-400' },
  { step: '02', title: 'Rough-in & panel inspection', amount: '$500.00', status: 'Pending sign-off', tone: 'text-blue-600 dark:text-blue-400' },
  { step: '03', title: 'Final walkthrough & release', amount: '$430.00', status: 'Scheduled', tone: 'text-muted' },
]

const popularTrades = ['Plumbing', 'Electrical', 'HVAC', 'Painting', 'Cleaning', 'Landscaping']
const quickProject = ref('')

async function launchJobPost() {
  const q = quickProject.value.trim()
  await navigateTo(q ? `/post-job?title=${encodeURIComponent(q)}` : '/post-job')
}
</script>

<template>
  <section class="relative overflow-hidden border-b border-default bg-default">
    <!-- Subtle Attio-style coordinate grid backdrop -->
    <div
      class="attio-grid-bg attio-mask-radial pointer-events-none absolute inset-0 opacity-60"
      aria-hidden="true"
    />

    <UContainer class="relative border-x border-default/60 pb-14 pt-12 sm:pt-16 lg:pb-20 lg:pt-20">
      <!-- Architectural corner crosshairs -->
      <span class="pointer-events-none absolute -bottom-2 -left-1.5 hidden font-mono text-xs text-muted/60 lg:block" aria-hidden="true">+</span>
      <span class="pointer-events-none absolute -bottom-2 -right-1.5 hidden font-mono text-xs text-muted/60 lg:block" aria-hidden="true">+</span>

      <!-- Centered Editorial Hero -->
      <div class="mx-auto max-w-3xl text-center">
        <NuxtLink
          to="/post-job"
          class="inline-flex items-center gap-2 rounded-full border border-default bg-default/90 px-3 py-1 text-xs font-medium text-muted shadow-2xs transition-colors hover:border-accented hover:text-highlighted"
        >
          <span class="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
            New
          </span>
          <span>Side-by-side quotes &amp; escrow milestones</span>
          <UIcon name="i-lucide-arrow-right" class="size-3.5 text-muted" aria-hidden="true" />
        </NuxtLink>

        <h1 class="mt-6 text-balance text-4xl font-semibold tracking-[-0.035em] text-highlighted sm:text-5xl lg:text-[4rem] lg:leading-[1.06]">
          Find a verified local pro
          <span class="text-muted">for anything around your home.</span>
        </h1>

        <p class="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
          {{ heroContent.subheadline }}
        </p>

        <!-- Quick SaaS Job-to-Quote Launcher -->
        <form
          class="mx-auto mt-8 flex max-w-xl flex-col gap-2 rounded-xl border border-default bg-default p-1.5 shadow-xs sm:flex-row sm:items-center"
          @submit.prevent="launchJobPost"
        >
          <UInput
            v-model="quickProject"
            name="quick-project"
            placeholder="Describe your job (e.g. Install EV charger, fix leak)..."
            icon="i-lucide-sparkles"
            variant="none"
            size="lg"
            class="w-full min-w-0 flex-1"
          />
          <UButton
            type="submit"
            label="Get Quotes"
            icon="i-lucide-arrow-right"
            trailing
            color="primary"
            variant="solid"
            size="lg"
            class="shrink-0 justify-center"
          />
        </form>

        <div class="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-muted">
          <span>Free for homeowners</span>
          <span aria-hidden="true">·</span>
          <span>Avg 3–5 itemized quotes</span>
          <span aria-hidden="true">·</span>
          <NuxtLink to="/find-pros" class="font-medium text-highlighted hover:text-primary">
            Or browse verified pros →
          </NuxtLink>
        </div>
      </div>

      <!-- Floating Interactive Workspace Mockup (Attio product-first showcase) -->
      <div class="mx-auto mt-12 max-w-5xl lg:mt-14">
        <div class="panel panel-highlight overflow-hidden border border-default bg-default">
          <!-- Window Top Bar -->
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-default bg-muted/30 px-4 py-2.5">
            <div class="flex items-center gap-3">
              <div class="flex items-center gap-1.5" aria-hidden="true">
                <span class="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span class="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span class="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              </div>
              <span class="hidden h-4 w-px bg-default sm:block" aria-hidden="true" />
              <span class="font-mono text-xs text-muted">
                Job #LP-2048 · Panel Upgrade &amp; Recessed Lighting
              </span>
            </div>

            <!-- Interactive View Switcher -->
            <div class="flex items-center gap-1 rounded-lg border border-default bg-default p-0.5" role="tablist" aria-label="Workspace preview views">
              <button
                v-for="view in views"
                :key="view.id"
                type="button"
                role="tab"
                :aria-selected="activeView === view.id"
                class="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
                :class="activeView === view.id
                  ? 'bg-primary text-inverted'
                  : 'text-muted hover:text-highlighted'"
                @click="activeView = view.id"
              >
                <UIcon :name="view.icon" class="size-3.5" aria-hidden="true" />
                <span>{{ view.label }}</span>
              </button>
            </div>
          </div>

          <!-- View 1: Quote Matrix (Data-dense Attio table) -->
          <div v-if="activeView === 'quotes'" class="overflow-x-auto">
            <table class="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr class="border-b border-default bg-muted/20 font-mono text-[11px] uppercase tracking-wider text-muted">
                  <th class="px-4 py-2.5 font-medium">Verified Pro</th>
                  <th class="px-4 py-2.5 font-medium">Status</th>
                  <th class="px-4 py-2.5 font-medium">Credentials</th>
                  <th class="px-4 py-2.5 font-medium">Estimate</th>
                  <th class="px-4 py-2.5 font-medium">Timeline</th>
                  <th class="px-4 py-2.5 font-medium text-right">Rating</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-default">
                <tr
                  v-for="row in quoteRows"
                  :key="row.pro"
                  class="transition-colors hover:bg-muted/20"
                >
                  <td class="px-4 py-3.5">
                    <div class="flex items-center gap-2.5">
                      <span class="flex size-7 shrink-0 items-center justify-center rounded-md border border-default bg-muted/50 font-mono text-xs font-semibold text-highlighted">
                        {{ row.pro.slice(0, 2).toUpperCase() }}
                      </span>
                      <div>
                        <p class="font-medium text-highlighted">{{ row.pro }}</p>
                        <p class="text-xs text-muted">{{ row.trade }}</p>
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-3.5">
                    <span
                      class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
                      :class="row.statusClass"
                    >
                      <span class="size-1.5 rounded-full bg-current" aria-hidden="true" />
                      {{ row.status }}
                    </span>
                  </td>
                  <td class="px-4 py-3.5 font-mono text-xs text-muted">
                    {{ row.license }}
                  </td>
                  <td class="px-4 py-3.5 font-mono font-semibold text-highlighted">
                    {{ row.estimate }}
                  </td>
                  <td class="px-4 py-3.5 text-muted">
                    {{ row.timeline }}
                  </td>
                  <td class="px-4 py-3.5 text-right font-mono text-xs text-highlighted">
                    ★ {{ row.rating }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- View 2: Verified Pros Directory -->
          <div v-else-if="activeView === 'directory'" class="grid gap-px bg-default sm:grid-cols-3">
            <div
              v-for="pro in directoryCards"
              :key="pro.name"
              class="bg-default p-5"
            >
              <div class="flex items-center justify-between">
                <span class="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                  <UIcon name="i-lucide-badge-check" class="size-3.5" aria-hidden="true" />
                  Verified
                </span>
                <span class="font-mono text-xs text-muted">{{ pro.area }}</span>
              </div>
              <p class="mt-4 font-semibold text-highlighted">{{ pro.name }}</p>
              <p class="mt-1 text-xs text-muted">{{ pro.badge }}</p>
              <div class="mt-4 flex items-center justify-between border-t border-default pt-3 font-mono text-xs">
                <span class="text-highlighted">★ {{ pro.score }}</span>
                <span class="text-muted">{{ pro.jobs }}</span>
              </div>
            </div>
          </div>

          <!-- View 3: Escrow Ledger -->
          <div v-else class="divide-y divide-default">
            <div
              v-for="item in escrowMilestones"
              :key="item.step"
              class="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
            >
              <div class="flex items-center gap-3.5">
                <span class="font-mono text-xs font-semibold text-muted">{{ item.step }}</span>
                <span class="font-medium text-highlighted">{{ item.title }}</span>
              </div>
              <div class="flex items-center gap-4">
                <span class="text-xs font-medium" :class="item.tone">{{ item.status }}</span>
                <span class="font-mono text-sm font-semibold text-highlighted">{{ item.amount }}</span>
              </div>
            </div>
          </div>

          <!-- Workspace Footer Bar -->
          <div class="flex flex-wrap items-center justify-between gap-3 border-t border-default bg-muted/20 px-4 py-2.5 text-xs text-muted">
            <div class="flex flex-wrap items-center gap-4">
              <span v-for="point in heroContent.trustPoints.slice(0, 3)" :key="point.label" class="inline-flex items-center gap-1.5">
                <UIcon :name="point.icon" class="size-3.5 text-primary" aria-hidden="true" />
                <span>{{ point.label }}</span>
              </span>
            </div>
            <NuxtLink to="/post-job" class="inline-flex items-center gap-1 font-medium text-primary hover:underline">
              <span>Try with your own project</span>
              <UIcon name="i-lucide-arrow-up-right" class="size-3.5" aria-hidden="true" />
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Popular Trades Strip -->
      <div class="mx-auto mt-12 flex max-w-4xl flex-wrap items-center justify-center gap-2">
        <span class="mr-2 font-mono text-[11px] uppercase tracking-wider text-muted">
          Popular trades:
        </span>
        <NuxtLink
          v-for="label in popularTrades"
          :key="label"
          :to="`/categories/${label.toLowerCase()}`"
          class="rounded-full border border-default bg-default px-3 py-1 text-xs font-medium text-muted transition-colors hover:border-accented hover:text-highlighted"
        >
          {{ label }}
        </NuxtLink>
      </div>
    </UContainer>
  </section>
</template>
