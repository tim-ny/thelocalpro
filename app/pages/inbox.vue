<script setup lang="ts">
import type { InboxConversation, InboxMessage } from '../../shared/types/inbox'

definePageMeta({ layout: 'dashboard', middleware: 'customer-auth' })
useSeoMeta({ title: 'Inbox', description: 'Conversations with verified service providers who’ve quoted on your jobs.', robots: 'noindex, follow' })

const { user } = useUserSession()
const currentUserId = computed(() => Number(user.value?.id || 0))
const { open: openPostJobModal } = usePostJobModal()

const { data, pending, error, refresh } = await useAsyncData<{ conversations: InboxConversation[] }>('customer-inbox', () => $fetch('/api/inbox'))
const conversations = computed(() => data.value?.conversations ?? [])

const selectedId = ref('')
const messages = ref<InboxMessage[]>([])
const messagesPending = ref(false)
const messagesError = ref('')
const mobileThread = ref(false)
const draft = ref('')
const sending = ref(false)

const selectedConversation = computed(() => conversations.value.find(conversation => conversation.id === selectedId.value) ?? null)

function formatMoney(cents: number): string { return `$${(cents / 100).toFixed(0)}` }
function formatDate(value: string): string { return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value)) }
function quoteLabel(status: InboxConversation['quoteStatus']): string { return { pending: 'Quoted', accepted: 'Quote accepted', declined: 'Quote declined', withdrawn: 'Quote withdrawn' }[status] }

async function openConversation(id: string) {
  selectedId.value = id
  mobileThread.value = true
  messagesPending.value = true
  messagesError.value = ''
  const conversation = conversations.value.find(item => item.id === id)
  if (!conversation) { messagesPending.value = false; return }

  try {
    const result = await $fetch<{ messages: InboxMessage[] }>('/api/inbox/messages', { query: { jobId: conversation.jobId, proId: conversation.proId } })
    messages.value = result.messages
    await $fetch('/api/inbox/read', { method: 'POST', body: { jobId: conversation.jobId, proId: conversation.proId } })
    await refresh()
  }
  catch (e) { messagesError.value = e instanceof Error ? e.message : 'Couldn’t load conversation.' }
  finally { messagesPending.value = false }
}

async function sendMessage() {
  const body = draft.value.trim()
  const conversation = selectedConversation.value
  if (!body || !conversation || sending.value) return
  sending.value = true
  messagesError.value = ''
  try {
    await $fetch('/api/inbox/messages', { method: 'POST', body: { jobId: conversation.jobId, proId: conversation.proId, body } })
    draft.value = ''
    await openConversation(conversation.id)
  }
  catch (e) { messagesError.value = e instanceof Error ? e.message : 'Couldn’t send message.' }
  finally { sending.value = false }
}

watch(conversations, (list) => {
  if (!list.length) { selectedId.value = ''; messages.value = []; return }
  if (!list.some(item => item.id === selectedId.value)) { selectedId.value = '' }
}, { immediate: true })
</script>

<template>
  <DashboardShell active-tab="messages">
    <UAlert v-if="error" class="mb-4" title="Couldn’t load inbox" :description="error.message" color="error" variant="subtle"><template #actions><UButton label="Retry" size="sm" @click="() => refresh()" /></template></UAlert>

    <UCard class="overflow-hidden" :ui="{ body: 'p-0' }">
      <div v-if="pending" class="space-y-3 p-4"><USkeleton v-for="n in 4" :key="n" class="h-16 w-full" /></div>
      <UEmpty v-else-if="!conversations.length" icon="i-lucide-inbox" title="No pros have quoted yet" description="When verified pros respond to your jobs, conversations will appear here." :actions="[{ label: 'Post a job', onClick: openPostJobModal }]" class="p-6" />
      <div v-else class="grid min-h-[32rem] lg:grid-cols-[18rem_minmax(0,1fr)]">
        <!-- Conversation list. Mobile shows list OR thread, never both. -->
        <aside :class="mobileThread ? 'hidden lg:block' : 'block'" class="border-default lg:border-r" aria-label="Conversations">
          <div class="p-3"><UInput placeholder="Search conversations" icon="i-lucide-search" disabled aria-label="Search conversations" class="w-full" /></div>
          <ul class="max-h-[32rem] overflow-y-auto overscroll-contain border-t border-default p-2 lg:border-t-0">
            <li v-for="conversation in conversations" :key="conversation.id"><button type="button" class="mt-1 w-full rounded-md p-3 text-left transition-colors first:mt-0" :class="selectedId === conversation.id ? 'bg-primary/10' : 'bg-transparent'" @click="openConversation(conversation.id)"><div class="flex items-start gap-3"><UAvatar :src="conversation.proAvatar || undefined" :alt="conversation.proName" size="sm" /><div class="min-w-0 flex-1"><div class="flex items-center justify-between gap-2"><p class="truncate text-sm font-semibold text-highlighted">{{ conversation.proName }}</p><UBadge v-if="conversation.unreadCount" color="primary" size="xs">{{ conversation.unreadCount }}</UBadge></div><p class="mt-0.5 truncate text-xs text-muted">{{ conversation.jobTitle }}</p><p class="mt-1 truncate text-xs text-muted">{{ conversation.lastMessageBody || quoteLabel(conversation.quoteStatus) + ' · ' + formatMoney(conversation.quoteAmount) }}</p></div></div></button></li>
          </ul>
        </aside>

        <!-- Simple thread + composer. -->
        <section v-if="selectedConversation" :class="mobileThread ? 'block' : 'hidden lg:block'" class="flex min-w-0 flex-col" aria-label="Conversation">
          <header class="flex items-center gap-3 border-b border-default p-4"><UButton class="lg:hidden" icon="i-lucide-arrow-left" color="neutral" variant="ghost" size="sm" aria-label="Back to conversations" @click="mobileThread = false" /><UAvatar :src="selectedConversation.proAvatar || undefined" :alt="selectedConversation.proName" size="sm" /><div class="min-w-0 flex-1"><h2 class="truncate font-semibold text-highlighted">{{ selectedConversation.proName }}</h2><p class="truncate text-xs text-muted">{{ selectedConversation.jobTitle }}</p></div><UBadge color="neutral" variant="subtle">{{ formatMoney(selectedConversation.quoteAmount) }}</UBadge></header>

          <div class="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4" aria-live="polite">
            <div v-if="messagesPending" class="space-y-3"><USkeleton class="h-12 w-2/3" /><USkeleton class="ml-auto h-12 w-1/2" /></div>
            <UEmpty v-else-if="!messages.length" icon="i-lucide-message-circle" title="No messages yet" description="Send a question to this pro. Scope + pricing changes should still be confirmed in your quote." class="my-4" />
            <div v-else><p v-for="message in messages" :key="message.id" class="mb-2 flex" :class="message.senderId === currentUserId ? 'justify-end' : 'justify-start'"><span class="max-w-[85%] rounded-md px-3 py-2 text-sm leading-relaxed" :class="message.senderId === currentUserId ? 'bg-primary text-inverted' : 'bg-muted text-highlighted'"><span class="block whitespace-pre-wrap break-words">{{ message.body }}</span><span class="mt-1 block text-[10px] opacity-70">{{ formatDate(message.createdAt) }}</span></span></p></div>
            <UAlert v-if="messagesError" title="Message issue" :description="messagesError" color="error" variant="subtle" />
          </div>

          <UForm class="border-t border-default p-3" :state="{ body: draft }" @submit="sendMessage"><UFormField name="body" label="Message" class="sr-only"><span class="sr-only">Message</span></UFormField><div class="flex items-end gap-2"><UTextarea v-model="draft" name="body" placeholder="Ask about scope, timing, materials…" :rows="2" maxlength="5000" class="flex-1" :disabled="sending" /><UButton type="submit" icon="i-lucide-send" label="Send" size="sm" :loading="sending" :disabled="sending || !draft.trim()" /></div></UForm>
        </section>
        <div v-else class="hidden items-center justify-center p-6 text-center text-sm text-muted lg:flex">Select a conversation.</div>
      </div>
    </UCard>
  </DashboardShell>
</template>
