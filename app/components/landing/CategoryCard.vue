<script setup lang="ts">
import type { Category } from '../../data/landing'

defineProps<{ category: Category }>()
</script>

<template>
  <NuxtLink
    :to="`/categories/${category.slug}`"
    class="group flex h-full flex-col overflow-hidden rounded-xl border border-default bg-default shadow-sm transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/30 focus-visible:outline-2 focus-visible:outline-offset-2"
  >
    <div class="aspect-[4/3] overflow-hidden bg-muted">
      <NuxtImg
        :src="category.image"
        :alt="category.imageAlt"
        width="800"
        height="600"
        sizes="sm:100vw md:50vw lg:33vw"
        class="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        loading="lazy"
        decoding="async"
      />
    </div>
    <div class="flex flex-1 items-start gap-3 p-5">
      <div class="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
        <UIcon :name="category.icon" class="size-4" aria-hidden="true" />
      </div>
      <div class="min-w-0">
        <h3 class="font-semibold text-highlighted">{{ category.name }}</h3>
        <p class="mt-1 text-sm leading-relaxed text-muted">{{ category.description }}</p>
      </div>
    </div>
  </NuxtLink>
</template>
