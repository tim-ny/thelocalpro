<script setup lang="ts">
import type { Category } from '../../data/landing'

defineProps<{ category: Category }>()
</script>

<template>
  <NuxtLink
    :to="`/categories/${category.slug}`"
    class="group flex h-full flex-col overflow-hidden rounded-xl border border-default bg-default transition-[border-color,box-shadow] duration-200 hover:border-accented hover:shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2"
  >
    <div class="aspect-16/10 overflow-hidden border-b border-default bg-muted/30">
      <NuxtImg
        :src="category.image"
        :alt="category.imageAlt"
        width="800"
        height="600"
        sizes="sm:100vw md:50vw lg:33vw"
        class="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        loading="lazy"
        decoding="async"
      />
    </div>
    <div class="flex flex-1 items-start justify-between gap-3 p-5">
      <div class="flex items-start gap-3 min-w-0">
        <div class="flex size-9 shrink-0 items-center justify-center rounded-lg border border-default bg-muted/40 text-highlighted transition-colors group-hover:border-primary/30 group-hover:text-primary">
          <UIcon :name="category.icon" class="size-4" aria-hidden="true" />
        </div>
        <div class="min-w-0">
          <h3 class="text-sm font-semibold tracking-tight text-highlighted">{{ category.name }}</h3>
          <p class="mt-1 text-xs leading-relaxed text-muted">{{ category.description }}</p>
        </div>
      </div>
      <UIcon
        name="i-lucide-arrow-up-right"
        class="mt-1 size-4 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100"
        aria-hidden="true"
      />
    </div>
  </NuxtLink>
</template>
