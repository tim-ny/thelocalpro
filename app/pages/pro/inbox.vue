<script setup lang="ts">
import type { InboxConversation, InboxMessage } from '../../../shared/types/inbox'

definePageMeta({ layout: 'dashboard', middleware: 'pro-onboarded' })
useSeoMeta({ title: 'Inbox', robots: 'noindex, follow' })

const { user } = useUserSession()
const currentUserId = computed(() => Number(user.value?.id || 0))

const { data, pending, error, refresh } = await useAsyncData<{ conversations: InboxConversation[] }>('pro-inbox', () => $fetch('/api/pro/inbox'))
const conversations = computed(() => data.value?.conversations ?? [])

const selectedId = ref('')
const threadItems = ref<Array<{ kind: 'message'; message: InboxMessage }>>([])
const messagesPending = ref(false)
const messagesError = ref('')
const mobileThread = ref(false)
const draft = ref('')
const sending = ref(false)

const selectedConversation = computed(() => conversations.value.find(c => c.id === selectedId.value) ?? null)

function isMine(message: InboxMessage): boolean { return message.senderId === currentUserId.value }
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
    threadItems.value = result.messages.map(message => ({ kind: 'message', message }))
    await $fetch('/api/inbox/read', { method: 'POST', body: { jobId: conversation.jobId, proId: conversation.proId } })
    await refresh()
  } catch (e) { messagesError.value = e instanceof Error ? e.message : 'Couldn’t load conversation.' }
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
  } catch (e) { messagesError.value = e instanceof Error ? e.message : 'Couldn’t send message.' }
  finally { sending.value = false }
}

let ws: WebSocket | null = null
function connectInboxWs() {
  if (import.meta.server) return
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  ws = new WebSocket(`${proto}//${window.location.host}/ws/inbox`)
  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(String(event.data))
      if (data?.type !== 'inbox.message' || !data.message) return
      const msg = data.message as InboxMessage
      const conv = selectedConversation.value
      if (conv && msg.jobId === conv.jobId) {
        const belongs = msg.senderId === currentUserId.value || msg.recipientId === currentUserId.value
        if (belongs && !threadItems.value.some(i => i.message.id === msg.id)) {
          threadItems.value = [...threadItems.value, { kind: 'message', message: msg }]
        }
      }
      refresh()
    } catch { /* ignore */ }
  }
  ws.onclose = () => { ws = null; setTimeout(() => { if (!ws) connectInboxWs() }, 2000) }
}

onMounted(connectInboxWs)
onBeforeUnmount(() => { ws?.close(); ws = null })
</script>

<template>
  <DashboardProDashboardShell v-slot="{ }" active-tab="messages">
    <UAlert v-if="error" class="mb-4" title="Couldn’t load inbox" :description="error.message" color="error" variant="subtle" />
    <UCard class="overflow-hidden" :ui="{ body: 'p-0' }">
      <div v-if="pending" class="space-y-3 p-4"><USkeleton v-for="n in 4" :key="n" class="h-16 w-full" /></div>
      <UEmpty v-else-if="!conversations.length" icon="i-lucide-inbox" title="No conversations yet" description="When you quote a job, a conversation opens here so you and the customer can discuss details." class="p-6" />
      <div v-else class="grid min-h-[calc(100dvh-10.5rem)] lg:min-h-[36rem] lg:grid-cols-[18rem_minmax(0,1fr)]">
        <aside :class="mobileThread ? 'hidden lg:flex lg:flex-col' : 'flex flex-col'" class="min-h-0 border-default lg:border-r" aria-label="Conversations">
          <div class="p-3 border-b border-default"><p class="text-sm font-medium text-highlighted">Conversations</p></div>
          <ul class="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
            <li v-for="conversation in conversations" :key="conversation.id">
              <button type="button" class="mt-1 w-full rounded-lg border border-transparent p-3 text-left transition-colors first:mt-0" :class="selectedId === conversation.id ? 'border-primary/20 bg-primary/10' : 'hover:bg-elevated/60'" @click="openConversation(conversation.id)">
                <div class="flex items-start gap-3">
                  <UAvatar :src="conversation.proAvatar || undefined" :alt="conversation.proName" size="sm" class="mt-0.5 shrink-0" />
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center justify-between gap-2">
                      <p class="truncate text-sm font-semibold text-highlighted">{{ conversation.proName }}</p>
                      <UBadge v-if="conversation.unreadCount" size="xs">{{ conversation.unreadCount }}</UBadge>
                    </div>
                    <p class="mt-0.5 truncate text-xs text-muted">{{ conversation.jobTitle }}</p>
                    <div class="mt-2 flex items-center justify-between gap-2 rounded-md bg-elevated/70 px-2 py-1.5 ring-1 ring-inset ring-default">
                      <span class="truncate text-[11px] font-medium text-muted">{{ quoteLabel(conversation.quoteStatus) }}</span>
                      <span class="shrink-0 text-xs font-semibold text-highlighted">{{ formatMoney(conversation.quoteAmount) }}</span>
                    </div>
                    <p class="mt-1.5 truncate text-xs text-muted">{{ conversation.lastMessageBody || 'Open to view conversation' }}</p>
                  </div>
                </div>
              </button>
            </li>
          </ul>
        </aside>

        <section v-if="selectedConversation" :class="mobileThread ? 'fixed inset-x-0 top-0 z-[60] flex h-[100dvh] bg-default lg:static lg:z-auto lg:h-auto lg:bg-transparent' : 'hidden lg:flex'" class="min-h-0 min-w-0 flex-col" aria-label="Conversation">
          <header class="flex items-center gap-3 border-b border-default p-4 pt-[max(1rem,env(safe-area-inset-top))] lg:pt-4">
            <UButton class="lg:hidden" icon="i-lucide-arrow-left" color="neutral" variant="ghost" size="sm" aria-label="Back to conversations" @click="mobileThread = false" />
            <UAvatar :src="selectedConversation.proAvatar || undefined" :alt="selectedConversation.proName" size="sm" />
            <div class="min-w-0 flex-1">
              <h2 class="truncate font-semibold text-highlighted">{{ selectedConversation.proName }}</h2>
              <p class="truncate text-xs text-muted">{{ selectedConversation.jobTitle }}</p>
            </div>
            <UBadge color="neutral" variant="subtle" class="shrink-0">{{ formatMoney(selectedConversation.quoteAmount) }}</UBadge>
          </header>

          <div class="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4" aria-live="polite">
            <div v-if="messagesPending" class="space-y-3"><USkeleton class="h-12 w-2/3" /><USkeleton class="ml-auto h-12 w-1/2" /></div>
            <UEmpty v-else-if="!threadItems.length" icon="i-lucide-message-circle" title="No messages yet" description="Start the conversation." class="my-4" />
            <div v-else class="space-y-3">
              <p v-for="item in threadItems" :key="item.message.id" class="flex" :class="isMine(item.message) ? 'justify-end' : 'justify-start'">
                <span class="max-w-[85%] rounded-md px-3 py-2 text-sm leading-relaxed sm:max-w-[75%]" :class="isMine(item.message) ? 'bg-primary text-inverted' : 'bg-muted text-highlighted'">
                  <span class="block whitespace-pre-wrap break-words">{{ item.message.body }}</span>
                  <span class="mt-1 block text-[10px] opacity-70">{{ formatDate(item.message.createdAt) }}</span>
                </span>
              </p>
            </div>
            <UAlert v-if="messagesError" title="Message issue" :description="messagesError" color="error" variant="subtle" />
          </div>

          <UForm class="border-t border-default p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:pb-3" :state="{ body: draft }" @submit="sendMessage">
            <UFormField name="body" label="Message" class="sr-only"><span class="sr-only">Message</span></UFormField>
            <div class="flex items-center gap-2">
              <UTextarea v-model="draft" name="body" placeholder="Reply to the customer..." :rows="1" :maxrows="4" autoresize maxlength="5000" class="flex-1" :disabled="sending" />
              <UButton type="submit" icon="i-lucide-send" label="Send" size="sm" class="shrink-0" :loading="sending" :disabled="sending || !draft.trim()" />
            </div>
          </UForm>
        </section>
        <div v-else class="hidden items-center justify-center p-6 text-center text-sm text-muted lg:flex">Select a conversation.</div>
      </div>
    </UCard>
  </DashboardProDashboardShell>
</template>
