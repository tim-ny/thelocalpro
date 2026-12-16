<script setup lang="ts">
const emit = defineEmits<{ provider: [name: string] }>()

const providers = [
  { name: 'Google', icon: 'i-simple-icons-google' },
  { name: 'Apple', icon: 'i-simple-icons-apple' },
  { name: 'Facebook', icon: 'i-simple-icons-facebook' },
]
</script>

<template>
  <div class="space-y-3">
    <UButton
      v-for="provider in providers"
      :key="provider.name"
      type="button"
      block
      :ui="{ trailingIcon: 'ms-0' }"
      color="neutral"
      variant="outline"
      size="lg"
      :icon="provider.icon"
      :label="`Continue with ${provider.name}`"
      @click="emit('provider', provider.name)"
    />
  </div>
</template>
