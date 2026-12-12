<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    description?: string
    maxWidth?: string
  }>(),
  { description: '', maxWidth: 'max-w-md' },
)
</script>

<template>
  <UContainer class="flex flex-1 items-center justify-center py-10 sm:py-14">
    <UPageCard
      :title="title"
      :description="description"
      :as="{ title: 'h1' }"
      variant="outline"
     
      class="mx-auto w-full"
      :class="maxWidth"
    >
      <slot />

      <div v-if="$slots.social" class="mt-6 space-y-3">
        <USeparator label="Or" />
        <div class="space-y-3">
          <slot name="social" />
        </div>
      </div>

      <div v-if="$slots.footer" class="mt-6 border-t border-default pt-5 text-center text-sm text-muted">
        <slot name="footer" />
      </div>

      <p v-if="$slots.terms" class="mt-5 text-center text-xs leading-relaxed text-muted">
        <slot name="terms" />
      </p>
    </UPageCard>
  </UContainer>
</template>
