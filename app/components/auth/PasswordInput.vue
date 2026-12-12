<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    name: string
    placeholder?: string
    autocomplete?: string
    required?: boolean
    disabled?: boolean
  }>(),
  {
    placeholder: '',
    autocomplete: 'current-password',
    required: false,
    disabled: false,
  },
)

const model = defineModel<string>({ default: '' })
const showPassword = ref(false)

const inputId = computed(() => `auth-${props.name}`)
</script>

<template>
  <UInput
    :id="inputId"
    v-model="model"
    :name="name"
    :type="showPassword ? 'text' : 'password'"
    :placeholder="placeholder"
    :autocomplete="autocomplete"
    :required="required"
    :disabled="disabled"
    class="w-full rounded-md"
  >
    <template #trailing>
      <UButton
        type="button"
        color="neutral"
        variant="ghost"
        size="sm"
        square
        :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
        :aria-label="showPassword ? 'Hide password' : 'Show password'"
        :disabled="disabled"
        @click="showPassword = !showPassword"
      />
    </template>
  </UInput>
</template>
