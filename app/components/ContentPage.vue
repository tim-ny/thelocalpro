<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    description: string
    eyebrow?: string
    icon?: string
    image?: string
    imageAlt?: string
    features?: { icon?: string; title: string; description: string }[]
    links?: { label: string; to: string; icon?: string; variant?: 'solid' | 'outline' | 'soft' | 'ghost' }[]
  }>(),
  { eyebrow: '', icon: '', image: '', imageAlt: '', features: () => [], links: () => [] },
)
</script>

<template>
  <UContainer class="px-4 py-12 sm:px-6 md:py-16">
    <UPageHero
      :headline="eyebrow"
      :title="title"
      :description="description"
      :links="links"
      orientation="horizontal"
      class="mx-auto max-w-5xl"
    >
      <NuxtImg
        v-if="image"
        :src="image"
        :alt="imageAlt"
        width="1200"
        height="900"
        sizes="sm:100vw lg:50vw"
        class="aspect-[4/3] w-full rounded-md object-cover"
        loading="eager"
        fetchpriority="high"
        decoding="async"
      />
      <span v-else-if="icon" class="mx-auto flex size-16 items-center justify-center rounded-md bg-primary/10 text-primary">
        <UIcon :name="icon" class="size-8" aria-hidden="true" />
      </span>
    </UPageHero>

    <UPageGrid v-if="features.length" class="mx-auto mt-12 max-w-5xl">
      <UPageCard v-for="feature in features" :key="feature.title" :title="feature.title" :description="feature.description">
        <template v-if="feature.icon" #leading>
          <UIcon :name="feature.icon" class="size-5 text-primary" aria-hidden="true" />
        </template>
      </UPageCard>
    </UPageGrid>

    <slot />
  </UContainer>
</template>
