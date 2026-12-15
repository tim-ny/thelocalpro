<script setup lang="ts">
useSeoMeta({
  title: 'Pricing',
  description: 'Free for homeowners to post jobs and compare quotes. Transparent monthly tiers for verified local service providers.',
})

const comparisonRows = [
  { feature: 'Post unlimited jobs & compare quotes', homeowner: 'Included', basic: '—', pro: '—', premium: '—' },
  { feature: 'Milestone escrow protection', homeowner: 'Included', basic: 'Included', pro: 'Included', premium: 'Included' },
  { feature: 'Verified license & insurance badge', homeowner: '—', basic: 'Included', pro: 'Included', premium: 'Included' },
  { feature: 'Active lead matching radius', homeowner: '—', basic: 'Up to 10 mi', pro: 'Up to 25 mi', premium: 'Custom metro' },
  { feature: 'Itemized quote templates', homeowner: '—', basic: '3 templates', pro: 'Unlimited', premium: 'Unlimited' },
  { feature: 'Shared booking calendar & reminders', homeowner: 'Included', basic: 'Basic', pro: 'Full sync', premium: 'Multi-crew' },
  { feature: 'Team seats & role permissions', homeowner: '—', basic: '1 seat', pro: 'Up to 5', premium: 'Unlimited' },
]
</script>

<template>
  <div class="bg-default">
    <!-- Top Architectural Header + Homeowner Free Banner -->
    <section class="relative overflow-hidden border-b border-default">
      <div class="attio-grid-bg attio-mask-radial pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
      <UContainer class="relative border-x border-default/60 py-12 md:py-16">
        <div class="mx-auto max-w-3xl text-center">
          <p class="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
            <span class="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            Transparent Pricing
          </p>
          <h1 class="mt-3 text-balance text-3xl font-semibold tracking-[-0.03em] text-highlighted sm:text-5xl">
            Free for homeowners. Built to scale for pros.
          </h1>
          <p class="mx-auto mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
            Post jobs, receive itemized quotes, and pay through milestone escrow at zero subscription cost. Pros pay a simple flat tier with zero pay-to-rank auctions.
          </p>
        </div>

        <!-- Homeowner $0 Card -->
        <div class="mx-auto mt-10 flex max-w-4xl flex-col justify-between gap-6 rounded-xl border border-default bg-default p-6 shadow-xs sm:flex-row sm:items-center sm:p-7">
          <div>
            <div class="flex items-center gap-2.5">
              <span class="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                Homeowners · $0 / month
              </span>
            </div>
            <h2 class="mt-2.5 text-lg font-semibold tracking-tight text-highlighted">
              Post jobs &amp; compare quotes for free
            </h2>
            <p class="mt-1 text-sm text-muted">
              Includes photo scoping, side-by-side quote comparison, direct messaging, and milestone escrow protection.
            </p>
          </div>
          <UButton
            to="/post-job"
            label="Post a Job Free"
            icon="i-lucide-file-text"
            color="primary"
            variant="solid"
            size="lg"
            class="shrink-0"
          />
        </div>
      </UContainer>
    </section>

    <!-- Pro Tiers Section -->
    <LandingPricingSection />

    <!-- Feature Comparison Matrix -->
    <section class="border-b border-default bg-default">
      <UContainer class="section-padding border-x border-default/60">
        <div class="mx-auto max-w-4xl">
          <h2 class="text-xl font-semibold tracking-tight text-highlighted">Compare platform capabilities</h2>
          <p class="mt-1 text-sm text-muted">Clear breakdown across homeowner accounts and service provider plans.</p>

          <div class="mt-6 overflow-x-auto rounded-xl border border-default bg-default">
            <table class="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr class="border-b border-default bg-muted/20 font-mono text-[11px] uppercase tracking-wider text-muted">
                  <th class="px-4 py-3 font-medium">Capability</th>
                  <th class="px-4 py-3 font-medium">Homeowner</th>
                  <th class="px-4 py-3 font-medium">Basic</th>
                  <th class="px-4 py-3 font-medium text-primary">Pro</th>
                  <th class="px-4 py-3 font-medium">Premium</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-default text-xs">
                <tr v-for="row in comparisonRows" :key="row.feature" class="hover:bg-muted/20">
                  <td class="px-4 py-3.5 font-medium text-highlighted">{{ row.feature }}</td>
                  <td class="px-4 py-3.5 font-mono text-muted">{{ row.homeowner }}</td>
                  <td class="px-4 py-3.5 font-mono text-muted">{{ row.basic }}</td>
                  <td class="px-4 py-3.5 font-mono font-medium text-highlighted">{{ row.pro }}</td>
                  <td class="px-4 py-3.5 font-mono text-muted">{{ row.premium }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </UContainer>
    </section>

    <LandingFaqSection />
  </div>
</template>
