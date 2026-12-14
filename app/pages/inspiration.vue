<script setup lang="ts">
import { unsplashUrl } from '../utils/unsplash'

useSeoMeta({ title: 'Project inspiration', description: 'Browse home renovation and service inspiration, then match real scope with verified local pros.' })

const inspiration = [
  { title: 'Kitchen remodel', category: 'Kitchen and bath', description: 'Consider cabinets, countertops, tile, lighting, plumbing and appliance scope separately.', id: '1618832515490-e181c4794a45', alt: 'A kitchen under renovation with white cabinets covered in plastic and brown paper', slug: 'kitchen-bath' },
  { title: 'Flooring', category: 'Flooring', description: 'Match material and subfloor condition, transitions, trim and cleanup.', id: '1785333765025-3796bb7d1ce2', alt: 'Sunlight and shadows falling on a wooden floor', slug: 'flooring' },
  { title: 'Outdoor landscaping', category: 'Landscaping', description: 'Plan drainage, lighting, irrigation, planting and recurring maintenance.', id: '1734303023491-db8037a21f09', alt: 'A man mowing a lawn with a lawn mower', slug: 'landscaping' },
  { title: 'Backyard patio', category: 'Landscaping', description: 'Choose hardscape, shade, seating and lighting and check access and utilities.', id: '1734303023491-db8037a21f09', alt: 'A man mowing a lawn with a lawn mower', slug: 'landscaping' },
  { title: 'Interior painting', category: 'Painting', description: 'Account for prep, patching, trim, color testing and protection and cleanup.', id: '1652829069834-2c05031199c5', alt: 'A man with a paint roller painting a wall', slug: 'painting' },
  { title: 'Roof replacement', category: 'Roofing', description: 'Check materials, sheathing, flashing, ventilation and gutters and inspection.', id: '1763665814538-8ba04597286c', alt: 'Workers installing roof tiles on a new building', slug: 'roofing' },
  { title: 'HVAC upgrade', category: 'HVAC', description: 'Verify sizing, ductwork, electrical and permits and indoor air quality and warranty.', id: '1776860155275-eee24bfb1dee', alt: 'Modern house exterior with heat pump unit', slug: 'hvac' },
]
</script>

<template>
  <UContainer class="px-4 py-12 sm:px-6 md:py-16">
    <UPageHeader title="Project inspiration" description="Stock photos and scope ideas, not claims of completed TheLocalPro jobs. Turn inspiration into a clear project and verified quotes." />

    <UAlert class="mt-5" icon="i-lucide-image" title="Stock inspiration" description="Images are Unsplash stock photography. Real project photos and verified completed-job galleries will appear as jobs are completed." variant="subtle" color="neutral" />

    <div class="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <UCard v-for="(item, index) in inspiration" :key="`${item.title}-${index}`" class="overflow-hidden" :ui="{ body: 'p-0' }">
        <NuxtImg
          :src="unsplashUrl(item.id, 800, 600)"
          :alt="item.alt"
          width="800"
          height="600"
          sizes="sm:100vw md:50vw lg:33vw"
          class="aspect-[4/3] w-full object-cover"
          loading="lazy"
          decoding="async"
        />
        <div class="p-5">
          <UBadge color="neutral" variant="subtle">{{ item.category }}</UBadge>
          <h2 class="mt-3 font-semibold text-highlighted">{{ item.title }}</h2>
          <p class="mt-2 text-sm leading-relaxed text-muted">{{ item.description }}</p>
          <UButton :to="`/categories/${item.slug}`" :label="`Find ${item.category.toLowerCase()} pros`" variant="ghost" class="mt-3 px-0" trailing-icon="i-lucide-arrow-right" />
        </div>
      </UCard>
    </div>
  </UContainer>
</template>
