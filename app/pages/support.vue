<script setup lang="ts">
import { faqs, siteConfig } from '../data/landing'

useSeoMeta({ title: 'Support Center', description: 'Get help with customer and pro accounts, jobs, quotes, scheduling, verification, reviews, disputes, safety, and messaging.' })

const { loggedIn } = useUserSession()
const route = useRoute()

const supportTopics = [
  { title: 'Customer accounts', description: 'Registration, login, profile, saved pros, notifications, and privacy.', icon: 'i-lucide-user' },
  { title: 'Posting jobs and quotes', description: 'Job scope, photos, budget, matching, proposals, comparisons, scheduling, and cancellations.', icon: 'i-lucide-file-text' },
  { title: 'Disputes and safety', description: 'Report fraud, inappropriate content, incomplete work, suspicious accounts, and request support.', icon: 'i-lucide-shield-alert' },
  { title: 'Service providers', description: 'Onboarding, verification, leads, calendar, teams, and pro support.', icon: 'i-lucide-hammer' },
  { title: 'Payments (coming later)', description: 'Payments/escrow are planned for a final phase. Contact support for billing questions.', icon: 'i-lucide-credit-card' },
  { title: 'Technical help', description: 'Sign-in problems, notifications, uploads, messaging, and account settings.', icon: 'i-lucide-circle-help' },
]

const supportFaqs = [
  ...faqs,
  { label: 'I didn’t receive my email verification link. What should I do?', content: 'Check spam and promotions, confirm the email address, request a new verification email, then use the newest link. Verification links expire for security.' },
  { label: 'How do I install TheLocalPro on my phone or desktop?', content: 'Use your browser’s “Install app” / “Add to Home Screen” action when offered.' },
]

const form = reactive({
  category: (String(route.query.category || 'general') as 'general' | 'dispute' | 'billing' | 'safety' | 'verification'),
  subject: String(route.query.subject || ''),
  message: '',
  jobId: route.query.jobId ? Number(route.query.jobId) : undefined,
})
const submitting = ref(false)
const notice = ref<{ color: 'success' | 'error'; title: string } | null>(null)

const { data: ticketsData, refresh: refreshTickets } = await useFetch<{ tickets: Array<{ id: number; category: string; subject: string; status: string; createdAt: string; jobId: number | null }> }>('/api/support', { immediate: loggedIn.value, default: () => ({ tickets: [] }) })
const closing = ref<number | null>(null)
const openTicketId = ref<number | null>(null)
const ticketMessages = ref<Array<{id:number; senderRole:string; body:string; createdAt:string}>>([])
const ticketReply = ref('')
const threadBusy = ref(false)

async function closeTicket(id: number) {
  closing.value = id
  try { await $fetch('/api/support/close', { method: 'POST', body: { id } }); await refreshTickets() }
  finally { closing.value = null }
}

async function openTicket(id: number) {
  openTicketId.value = openTicketId.value === id ? null : id
  ticketMessages.value = []
  if (!openTicketId.value) return
  const res = await $fetch<{ messages: typeof ticketMessages.value }>('/api/support/messages', { query: { ticketId: id } })
  ticketMessages.value = res.messages
}

async function sendTicketReply() {
  if (!openTicketId.value || !ticketReply.value.trim()) return
  threadBusy.value = true
  try {
    await $fetch('/api/support/messages', { method: 'POST', body: { ticketId: openTicketId.value, body: ticketReply.value } })
    ticketReply.value = ''
    const res = await $fetch<{ messages: typeof ticketMessages.value }>('/api/support/messages', { query: { ticketId: openTicketId.value } })
    ticketMessages.value = res.messages
  } finally { threadBusy.value = false }
}

async function submit() {
  submitting.value = true
  notice.value = null
  try {
    await $fetch('/api/support', { method: 'POST', body: { ...form, jobId: form.jobId || undefined } })
    notice.value = { color: 'success', title: 'Support request submitted. We’ll review it.' }
    form.subject = ''
    form.message = ''
    await refreshTickets()
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string } }
    notice.value = { color: 'error', title: err?.data?.statusMessage || 'Could not submit request.' }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UContainer class="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
    <UPageHeader title="Support Center" description="Find help, report an issue, or contact our support team." />

    <div class="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
      <UPageCard v-for="topic in supportTopics" :key="topic.title" :title="topic.title" :description="topic.description">
        <template #leading><UIcon :name="topic.icon" class="size-5 text-primary" /></template>
      </UPageCard>
    </div>

    <section class="mt-12" aria-labelledby="support-request">
      <h2 id="support-request" class="text-2xl font-semibold tracking-tight text-highlighted">Open a support request</h2>
      <p class="mt-2 text-sm text-muted">For disputes, safety issues, or job problems, include as much detail as possible.</p>
      <UCard class="mt-4" variant="outline">
        <UAlert v-if="!loggedIn" color="neutral" variant="subtle" title="Sign in to submit a request" description="You can still email support below." class="mb-4" />
        <form class="space-y-4" @submit.prevent="submit">
          <UFormField label="Category">
            <USelect v-model="form.category" :items="[{label:'General',value:'general'},{label:'Dispute / job issue',value:'dispute'},{label:'Safety / fraud',value:'safety'},{label:'Verification',value:'verification'},{label:'Billing',value:'billing'}]" value-key="value" label-key="label" class="w-full" />
          </UFormField>
          <UFormField label="Subject"><UInput v-model="form.subject" placeholder="What do you need help with?" class="w-full" /></UFormField>
          <UFormField label="Message"><UTextarea v-model="form.message" :rows="5" placeholder="Describe what happened, what you expected, and any relevant details." class="w-full" /></UFormField>
          <div class="flex items-center gap-3">
            <UButton type="submit" label="Submit request" :loading="submitting" :disabled="!loggedIn" />
            <UButton :to="`mailto:${siteConfig.supportEmail}`" label="Email support" color="neutral" variant="outline" icon="i-lucide-mail" />
          </div>
          <UAlert v-if="notice" :color="notice.color" variant="subtle" :title="notice.title" />
        </form>
      </UCard>
    </section>

    <section v-if="loggedIn" class="mt-10" aria-labelledby="my-tickets">
      <h2 id="my-tickets" class="text-xl font-semibold tracking-tight text-highlighted">Your requests</h2>
      <UCard class="mt-4" variant="outline">
        <UEmpty v-if="!ticketsData?.tickets?.length" icon="i-lucide-life-buoy" title="No support requests yet" description="Requests you submit will appear here." />
        <ul v-else class="divide-y divide-default">
          <li v-for="t in ticketsData.tickets" :key="t.id" class="py-3">
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-sm font-medium text-highlighted">{{ t.subject }}</p>
              <UBadge size="xs" color="neutral" variant="subtle">{{ t.status }}</UBadge>
              <span class="ml-auto text-xs text-muted">{{ new Date(t.createdAt).toLocaleString() }}</span>
            </div>
            <div class="mt-1 flex items-center gap-2">
              <p class="text-xs text-muted">{{ t.category }}<span v-if="t.jobId"> · Job #{{ t.jobId }}</span></p>
              <div class="ml-auto flex gap-2">
                <UButton size="xs" color="neutral" variant="ghost" :label="openTicketId === t.id ? 'Hide thread' : 'View thread'" @click="openTicket(t.id)" />
                <UButton v-if="t.status !== 'closed' && t.status !== 'resolved'" size="xs" color="neutral" variant="ghost" label="Close" :loading="closing === t.id" @click="closeTicket(t.id)" />
              </div>
            </div>
            <div v-if="openTicketId === t.id" class="mt-3 rounded-lg border border-default bg-elevated/20 p-3 space-y-3">
              <div v-if="!ticketMessages.length" class="text-xs text-muted">No messages yet.</div>
              <div v-for="m in ticketMessages" :key="m.id" class="text-sm">
                <p class="text-xs text-muted">{{ m.senderRole }} · {{ new Date(m.createdAt).toLocaleString() }}</p>
                <p class="whitespace-pre-wrap text-highlighted">{{ m.body }}</p>
              </div>
              <div class="flex gap-2">
                <UInput v-model="ticketReply" placeholder="Add a message..." class="flex-1" />
                <UButton size="sm" label="Send" :loading="threadBusy" :disabled="!ticketReply.trim()" @click="sendTicketReply" />
              </div>
            </div>
          </li>
        </ul>
      </UCard>
    </section>

    <section class="mt-12" aria-labelledby="support-faq">
      <h2 id="support-faq" class="text-2xl font-semibold tracking-tight text-highlighted">Frequently asked questions</h2>
      <UAccordion :items="supportFaqs" type="single" collapsible class="mt-5" />
    </section>
  </UContainer>
</template>
