<script setup lang="ts">
export interface LegalSection {
  title: string
  paragraphs?: string[]
  items?: string[]
}

const props = withDefaults(
  defineProps<{
    title: string
    description: string
    sections: LegalSection[]
    updated?: string
    note?: string
  }>(),
  { updated: '', note: '' },
)

useSeoMeta({ title: props.title, description: props.description, robots: 'index, follow' })
</script>

<template>
  <UContainer class="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
    <UPageHeader :title="title" :description="description">
      <template v-if="updated || note" #description>
        <div class="mt-3 space-y-2 text-muted">
          <p>{{ description }}</p>
          <p v-if="updated" class="text-sm">Last reviewed: {{ updated }}</p>
          <p v-if="note" class="text-sm">{{ note }}</p>
        </div>
      </template>
    </UPageHeader>

    <div class="mt-10 space-y-8">
      <section v-for="section in sections" :key="section.title" class="scroll-mt-24">
        <h2 class="text-xl font-semibold tracking-tight text-highlighted">{{ section.title }}</h2>
        <div class="mt-3 space-y-3">
          <p v-for="paragraph in section.paragraphs || []" :key="paragraph" class="leading-relaxed text-muted">
            {{ paragraph }}
          </p>
          <ul v-if="section.items?.length" class="list-disc space-y-2 pl-5 leading-relaxed text-muted">
            <li v-for="item in section.items" :key="item">{{ item }}</li>
          </ul>
        </div>
      </section>
    </div>
  </UContainer>
</template>
