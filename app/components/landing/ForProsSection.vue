<script setup lang="ts">
import { proFeatures } from '../../data/landing'

const displayedFeatures = proFeatures.slice(0, 4)

const pipelineRows = [
  { job: '200A Panel Upgrade', area: 'Ballard · 3.2 mi', budget: '$2,400', status: 'New Match', tone: 'text-blue-400 bg-blue-500/10 border-blue-500/25' },
  { job: 'Kitchen Recessed Lighting', area: 'Queen Anne · 4.8 mi', budget: '$1,380', status: 'Quote Sent', tone: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25' },
  { job: 'EV Charger Installation', area: 'Fremont · 2.1 mi', budget: '$950', status: 'Booked', tone: 'text-zinc-300 bg-zinc-800 border-zinc-700' },
]
</script>

<template>
  <!-- Attio's signature deep near-black contrast band -->
  <section id="for-pros" class="border-b border-zinc-800 bg-zinc-950 text-zinc-100">
    <UContainer class="section-padding border-x border-zinc-800/80">
      <div class="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
        <div class="lg:col-span-5">
          <LandingSectionHeading
            eyebrow="For Professionals"
            title="Grow your business with qualified local leads."
            description="No shared lead auctions. Receive scoped job matches in your service radius, send itemized quotes, and get paid via milestone escrow."
            inverted
          />

          <ul class="mt-8 space-y-3.5">
            <li
              v-for="feature in displayedFeatures"
              :key="feature.title"
              class="flex items-start gap-3 text-sm text-zinc-300"
            >
              <span class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400">
                <UIcon name="i-lucide-check" class="size-3" aria-hidden="true" />
              </span>
              <span>{{ feature.title }}</span>
            </li>
          </ul>

          <div class="mt-8 flex flex-wrap gap-3">
            <UButton
              to="/for-pros"
              label="Join as a Pro"
              color="neutral"
              variant="solid"
              size="lg"
              trailing-icon="i-lucide-arrow-right"
              class="bg-white text-zinc-950 hover:bg-zinc-200"
            />
            <UButton
              to="/support"
              label="How payouts work"
              color="neutral"
              variant="outline"
              size="lg"
              class="border-zinc-700 text-zinc-200 hover:bg-zinc-900"
            />
          </div>
        </div>

        <!-- Dark Pro Lead Pipeline Mockup -->
        <div class="lg:col-span-7">
          <div class="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/70 shadow-2xl">
            <div class="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
              <div class="flex items-center gap-2">
                <span class="size-2 rounded-full bg-emerald-400" aria-hidden="true" />
                <span class="font-mono text-xs text-zinc-300">Pro Pipeline · Active Territory</span>
              </div>
              <span class="font-mono text-[11px] text-zinc-400">Radius: 15 mi</span>
            </div>

            <div class="divide-y divide-zinc-800">
              <div
                v-for="item in pipelineRows"
                :key="item.job"
                class="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-zinc-900"
              >
                <div>
                  <p class="text-sm font-medium text-white">{{ item.job }}</p>
                  <p class="mt-0.5 font-mono text-xs text-zinc-400">{{ item.area }}</p>
                </div>
                <div class="flex items-center gap-4">
                  <span class="font-mono text-sm font-semibold text-white">{{ item.budget }}</span>
                  <span
                    class="rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                    :class="item.tone"
                  >
                    {{ item.status }}
                  </span>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-px border-t border-zinc-800 bg-zinc-800">
              <div class="bg-zinc-950/70 p-4">
                <p class="font-mono text-[10px] uppercase tracking-wider text-zinc-400">Escrow Fee</p>
                <p class="mt-1 font-mono text-sm font-semibold text-white">Transparent</p>
              </div>
              <div class="bg-zinc-950/70 p-4">
                <p class="font-mono text-[10px] uppercase tracking-wider text-zinc-400">Payout Speed</p>
                <p class="mt-1 font-mono text-sm font-semibold text-white">Next-day ACH</p>
              </div>
              <div class="bg-zinc-950/70 p-4">
                <p class="font-mono text-[10px] uppercase tracking-wider text-zinc-400">Lead Sharing</p>
                <p class="mt-1 font-mono text-sm font-semibold text-emerald-400">Zero resale</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UContainer>
  </section>
</template>
