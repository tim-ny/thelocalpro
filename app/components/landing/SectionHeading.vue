<script setup lang="ts">
withDefaults(
  defineProps<{
    eyebrow?: string
    title: string
    description?: string
    align?: 'left' | 'center'
    inverted?: boolean
  }>(),
  { eyebrow: '', description: '', align: 'left', inverted: false },
)
</script>

<template>
  <div :class="align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'">
    <p
      v-if="eyebrow"
      class="mb-3 inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-widest"
      :class="inverted ? 'text-blue-400' : 'text-primary'"
    >
      <span class="size-1.5 rounded-full bg-current" aria-hidden="true" />
      <span>{{ eyebrow }}</span>
    </p>
    <h2
      class="text-balance text-3xl font-semibold tracking-[-0.03em] md:text-4xl"
      :class="inverted ? 'text-white' : 'text-highlighted'"
    >
      {{ title }}
    </h2>
    <p
      v-if="description"
      class="mt-4 text-pretty text-base leading-relaxed md:text-lg"
      :class="inverted ? 'text-zinc-400' : 'text-muted'"
    >
      {{ description }}
    </p>
  </div>
</template>
