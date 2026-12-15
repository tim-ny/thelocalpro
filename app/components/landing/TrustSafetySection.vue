<script setup lang="ts">
import { trustSafety } from '../../data/landing'

const items = trustSafety.slice(0, 4)
</script>

<template>
  <section id="trust-safety" class="border-b border-default bg-default">
    <UContainer class="section-padding border-x border-default/60">
      <LandingSectionHeading
        eyebrow="Trust & Safety"
        title="Built for peace of mind."
        description="Every part of TheLocalPro is engineered to help you hire safely and get work done right."
        align="center"
      />

      <!-- Attio-style Bento Grid -->
      <div class="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <!-- Bento Card 1 (7 cols): Credential Verification -->
        <div class="flex flex-col justify-between overflow-hidden rounded-xl border border-default bg-default p-6 shadow-2xs lg:col-span-7">
          <div>
            <div class="flex items-center gap-2.5">
              <span class="flex size-8 items-center justify-center rounded-md border border-default bg-muted/40 text-primary">
                <UIcon :name="items[0]?.icon || 'i-lucide-badge-check'" class="size-4" aria-hidden="true" />
              </span>
              <span class="font-mono text-[11px] uppercase tracking-wider text-muted">Verification</span>
            </div>
            <h3 class="mt-4 text-lg font-semibold tracking-tight text-highlighted">
              {{ items[0]?.title }}
            </h3>
            <p class="mt-2 max-w-xl text-sm leading-relaxed text-muted">
              {{ items[0]?.description }}
            </p>
          </div>

          <div class="mt-6 grid gap-2.5 rounded-lg border border-default bg-muted/20 p-3.5 sm:grid-cols-3">
            <div class="rounded-md border border-default bg-default p-3">
              <p class="font-mono text-[10px] uppercase tracking-wider text-muted">License</p>
              <p class="mt-1 font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">Active · Verified</p>
            </div>
            <div class="rounded-md border border-default bg-default p-3">
              <p class="font-mono text-[10px] uppercase tracking-wider text-muted">Insurance</p>
              <p class="mt-1 font-mono text-xs font-semibold text-highlighted">$2M Liability</p>
            </div>
            <div class="rounded-md border border-default bg-default p-3">
              <p class="font-mono text-[10px] uppercase tracking-wider text-muted">Screening</p>
              <p class="mt-1 font-mono text-xs font-semibold text-highlighted">ID + Background</p>
            </div>
          </div>
        </div>

        <!-- Bento Card 2 (5 cols): Zero Pay-to-Rank -->
        <div class="flex flex-col justify-between overflow-hidden rounded-xl border border-default bg-default p-6 shadow-2xs lg:col-span-5">
          <div>
            <div class="flex items-center gap-2.5">
              <span class="flex size-8 items-center justify-center rounded-md border border-default bg-muted/40 text-primary">
                <UIcon :name="items[1]?.icon || 'i-lucide-lock'" class="size-4" aria-hidden="true" />
              </span>
              <span class="font-mono text-[11px] uppercase tracking-wider text-muted">Protection</span>
            </div>
            <h3 class="mt-4 text-lg font-semibold tracking-tight text-highlighted">
              {{ items[1]?.title }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-muted">
              {{ items[1]?.description }}
            </p>
          </div>

          <div class="mt-6 flex items-center justify-between rounded-lg border border-default bg-muted/20 px-4 py-3 font-mono text-xs">
            <span class="text-muted">Escrow status</span>
            <span class="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
              <span class="size-1.5 rounded-full bg-current" aria-hidden="true" />
              Milestone-gated
            </span>
          </div>
        </div>

        <!-- Bento Card 3 (5 cols) -->
        <div class="flex flex-col justify-between overflow-hidden rounded-xl border border-default bg-default p-6 shadow-2xs lg:col-span-5">
          <div>
            <div class="flex items-center gap-2.5">
              <span class="flex size-8 items-center justify-center rounded-md border border-default bg-muted/40 text-primary">
                <UIcon :name="items[2]?.icon || 'i-lucide-star'" class="size-4" aria-hidden="true" />
              </span>
              <span class="font-mono text-[11px] uppercase tracking-wider text-muted">Verified Reviews</span>
            </div>
            <h3 class="mt-4 text-lg font-semibold tracking-tight text-highlighted">
              {{ items[2]?.title }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-muted">
              {{ items[2]?.description }}
            </p>
          </div>

          <div class="mt-6 flex items-center justify-between rounded-lg border border-default bg-muted/20 px-4 py-3 text-xs">
            <span class="text-muted">Only completed escrow jobs</span>
            <span class="font-mono font-semibold text-highlighted">100% real</span>
          </div>
        </div>

        <!-- Bento Card 4 (7 cols) -->
        <div class="flex flex-col justify-between overflow-hidden rounded-xl border border-default bg-default p-6 shadow-2xs lg:col-span-7">
          <div>
            <div class="flex items-center gap-2.5">
              <span class="flex size-8 items-center justify-center rounded-md border border-default bg-muted/40 text-primary">
                <UIcon :name="items[3]?.icon || 'i-lucide-scale'" class="size-4" aria-hidden="true" />
              </span>
              <span class="font-mono text-[11px] uppercase tracking-wider text-muted">Fair Ranking</span>
            </div>
            <h3 class="mt-4 text-lg font-semibold tracking-tight text-highlighted">
              {{ items[3]?.title }}
            </h3>
            <p class="mt-2 max-w-xl text-sm leading-relaxed text-muted">
              {{ items[3]?.description }}
            </p>
          </div>

          <div class="mt-6 flex flex-wrap items-center gap-2">
            <span class="rounded-full border border-default bg-muted/30 px-3 py-1 font-mono text-[11px] text-muted">
              No boosted ads
            </span>
            <span class="rounded-full border border-default bg-muted/30 px-3 py-1 font-mono text-[11px] text-muted">
              No lead reselling
            </span>
            <span class="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 font-mono text-[11px] text-primary">
              Merit-based matching
            </span>
          </div>
        </div>
      </div>
    </UContainer>
  </section>
</template>
