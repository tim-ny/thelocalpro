<script setup lang="ts">
import type { FormError } from '@nuxt/ui'
import { siteConfig } from '../data/landing'

useSeoMeta({ title: 'Contact', description: 'Contact TheLocalPro for customer support, service-provider onboarding, safety, disputes, press, accessibility, and partnership questions.' })

interface ContactState { name: string; email: string; topic: string; message: string }

const state = reactive<ContactState>({ name: '', email: '', topic: 'support', message: '' })
const submitting = ref(false)
const notice = ref<{ title: string; description: string; color: 'success' | 'error' } | null>(null)

const topicOptions = [
  { label: 'Customer support', value: 'support' },
  { label: 'Service provider', value: 'pro' },
  { label: 'Dispute and safety', value: 'dispute' },
  { label: 'Payments', value: 'payments' },
  { label: 'Accessibility', value: 'accessibility' },
  { label: 'Press', value: 'press' },
  { label: 'Partnership', value: 'partnership' },
  { label: 'Other', value: 'other' },
]

function validate(formState: Partial<ContactState>): FormError[] {
  const errors: FormError[] = []
  if (!formState.name?.trim()) errors.push({ name: 'name', message: 'Add your name.' })
  if (!formState.email?.trim()) errors.push({ name: 'email', message: 'Enter your email.' })
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email)) errors.push({ name: 'email', message: 'Enter a valid email.' })
  if (!formState.message?.trim() || formState.message.trim().length < 10) errors.push({ name: 'message', message: 'Add a short message.' })
  return errors
}

async function onSubmit() {
  submitting.value = true
  await Promise.resolve()
  notice.value = { title: 'Message validated', description: 'Contact-form delivery isn’t connected yet. No message has been sent.', color: 'success' }
  submitting.value = false
}

function onValidationError() { notice.value = { title: 'Please check your message', description: 'Complete required fields with a valid email.', color: 'error' } }
</script>

<template>
  <UContainer class="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
    <UPageHeader title="Contact TheLocalPro" description="Questions about customer and pro accounts, jobs, verification, disputes, payments, safety, accessibility, press, or partnerships." />

    <div class="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_20rem]">
      <UCard :ui="{ body: 'p-5 sm:p-6' }">
        <UForm novalidate class="space-y-4" :state="state" :validate="validate" @submit="onSubmit" @error="onValidationError">
          <UFormField name="name" label="Name" required><UInput v-model="state.name" name="name" autocomplete="name" /></UFormField>
          <UFormField name="email" label="Email" required><UInput v-model="state.email" name="email" type="email" autocomplete="email" /></UFormField>
          <UFormField name="topic" label="Topic"><USelect v-model="state.topic" name="topic" :items="topicOptions" value-key="value" /></UFormField>
          <UFormField name="message" label="Message" required><UTextarea v-model="state.message" name="message" :rows="7" /></UFormField>
          <UButton type="submit" block label="Send message" icon="i-lucide-send" :loading="submitting" :disabled="submitting" />
        </UForm>
        <UAlert v-if="notice" :title="notice.title" :description="notice.description" :color="notice.color" variant="subtle" class="mt-5" />
      </UCard>

      <div class="space-y-4">
        <UCard>
          <h2 class="font-semibold text-highlighted">Email</h2>
          <a :href="`mailto:${siteConfig.supportEmail}`" class="mt-3 block text-sm text-primary hover:underline">{{ siteConfig.supportEmail }}</a>
        </UCard>
        <UCard>
          <h2 class="font-semibold text-highlighted">Support Center</h2>
          <p class="mt-2 text-sm text-muted">Check FAQs, verification help, payment help, disputes, PWA install, and account troubleshooting.</p>
          <UButton to="/support" label="Open Support Center" variant="outline" class="mt-4" />
        </UCard>
        <UCard>
          <h2 class="font-semibold text-highlighted">Safety and disputes</h2>
          <p class="mt-2 text-sm text-muted">Share non-sensitive details and relevant IDs. Never send passwords, verification codes, bank credentials, or private keys.</p>
        </UCard>
      </div>
    </div>
  </UContainer>
</template>
