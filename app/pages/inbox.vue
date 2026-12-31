<script setup lang="ts">
import type { InboxConversation, InboxMessage } from '../../shared/types/inbox'

definePageMeta({ layout: 'dashboard', middleware: 'customer-auth' })
useSeoMeta({ title: 'Inbox', description: 'Conversations with verified service providers who’ve quoted on your jobs.', robots: 'noindex, follow' })

const { user } = useUserSession()
const currentUserId = computed(() => Number(user.value?.id || 0))
const { open: openPostJobModal } = usePostJobModal()

const { data, pending, error, refresh } = await useAsyncData<{ conversations: InboxConversation[] }>('customer-inbox', () => $fetch('/api/inbox'))

type ThreadItem =
  | { kind: 'message'; message: InboxMessage }
  | { kind: 'job'; id: string; label: string; meta?: string }
  | { kind: 'bid'; id: number; from: 'pro' | 'customer'; name: string; amount: number; note?: string; createdAt: string; status: 'pending' | 'countered' | 'accepted' | 'declined' }
  | { kind: 'deal'; id: number; amount: number; proName: string; customerLabel: string; createdAt: string; note?: string }

const demoNow = Date.now()
const demoIso = (minsAgo: number) => new Date(demoNow - minsAgo * 60 * 1000).toISOString()
const demoConversations: InboxConversation[] = [
  { id: 'demo-101-11', jobId: -101, proId: -11, jobTitle: 'Fix leaking kitchen sink and replace tap', jobStatus: 'quoted', quoteAmount: 15000, quoteStatus: 'pending', proName: 'Alex Morgan', proAvatar: null, lastMessageBody: 'Sent a quote for $150', lastMessageAt: demoIso(20), unreadCount: 1, jobCount: 1, jobs: [{ jobId: -101, jobTitle: 'Fix leaking kitchen sink and replace tap', jobStatus: 'quoted', quoteAmount: 15000, quoteStatus: 'pending', quoteCreatedAt: demoIso(20) }] },
  { id: 'demo-102-12', jobId: -102, proId: -12, jobTitle: 'Install 4 ceiling lights and a dimmer switch', jobStatus: 'quoted', quoteAmount: 21000, quoteStatus: 'pending', proName: 'Sarah Khan', proAvatar: null, lastMessageBody: 'You countered with $190', lastMessageAt: demoIso(35), unreadCount: 0, jobCount: 1, jobs: [{ jobId: -102, jobTitle: 'Install 4 ceiling lights and a dimmer switch', jobStatus: 'quoted', quoteAmount: 21000, quoteStatus: 'pending', quoteCreatedAt: demoIso(80) }] },
  { id: 'demo-201-13', jobId: -201, proId: -13, jobTitle: 'Bathroom tile repair and resealing', jobStatus: 'in_progress', quoteAmount: 17000, quoteStatus: 'accepted', proName: 'Daniel Okafor', proAvatar: null, lastMessageBody: 'Deal agreed at $170', lastMessageAt: demoIso(90), unreadCount: 0, jobCount: 1, jobs: [{ jobId: -201, jobTitle: 'Bathroom tile repair and resealing', jobStatus: 'in_progress', quoteAmount: 17000, quoteStatus: 'accepted', quoteCreatedAt: demoIso(180) }] },
]

const demoThreadsByConversation: Record<string, ThreadItem[]> = {
  'demo-101-11': [
    { kind: 'job', id: 'job--101', label: 'Fix leaking kitchen sink and replace tap', meta: 'Quote • $150' },
    { kind: 'bid', id: -2001, from: 'pro', name: 'Alex Morgan', amount: 15000, note: 'Includes tap fitting, leak fix, and basic materials. Can come tomorrow morning.', createdAt: demoIso(20), status: 'pending' },
    { kind: 'message', message: { id: -1002, jobId: -101, senderId: currentUserId.value || -999, recipientId: -11, body: 'Thanks Alex. Does this include the tap fitting too?', readAt: demoIso(15), createdAt: demoIso(16) } },
    { kind: 'message', message: { id: -1003, jobId: -101, senderId: -11, recipientId: currentUserId.value || -999, body: 'Yes — fitting is included. I’ll bring the connectors just in case.', readAt: null, createdAt: demoIso(12) } },
  ],
  'demo-102-12': [
    { kind: 'job', id: 'job--102', label: 'Install 4 ceiling lights and a dimmer switch', meta: 'Quote • $210' },
    { kind: 'bid', id: -2101, from: 'pro', name: 'Sarah Khan', amount: 21000, note: '4 ceiling lights + dimmer switch install. Materials not included.', createdAt: demoIso(80), status: 'countered' },
    { kind: 'message', message: { id: -1102, jobId: -102, senderId: currentUserId.value || -999, recipientId: -12, body: 'Could you do it for $190 if I provide the dimmer switch?', readAt: demoIso(60), createdAt: demoIso(65) } },
    { kind: 'bid', id: -2102, from: 'customer', name: 'You', amount: 19000, note: 'Counter offer — customer provides dimmer switch.', createdAt: demoIso(35), status: 'pending' },
    { kind: 'message', message: { id: -1103, jobId: -102, senderId: -12, recipientId: currentUserId.value || -999, body: 'That works for me. I can confirm if you accept the updated amount.', readAt: demoIso(30), createdAt: demoIso(32) } },
  ],
  'demo-201-13': [
    { kind: 'job', id: 'job--201', label: 'Bathroom tile repair and resealing', meta: 'Accepted quote • $170' },
    { kind: 'bid', id: -2201, from: 'pro', name: 'Daniel Okafor', amount: 18500, note: 'Tile repair, resealing, and waterproofing around shower area.', createdAt: demoIso(180), status: 'countered' },
    { kind: 'bid', id: -2202, from: 'customer', name: 'You', amount: 17000, note: 'Counter offer — can we do $170?', createdAt: demoIso(150), status: 'accepted' },
    { kind: 'message', message: { id: -1202, jobId: -201, senderId: -13, recipientId: currentUserId.value || -999, body: 'Yes, $170 is fine. I can come Friday morning.', readAt: demoIso(130), createdAt: demoIso(140) } },
    { kind: 'deal', id: -2301, amount: 17000, proName: 'Daniel Okafor', customerLabel: 'You', createdAt: demoIso(90), note: 'Both parties agreed on the price. Job moved to in progress.' },
    { kind: 'message', message: { id: -1204, jobId: -201, senderId: -13, recipientId: currentUserId.value || -999, body: 'Great — I’ll bring the sealant and replacement tiles.', readAt: demoIso(85), createdAt: demoIso(90) } },
  ],
}

const isDemoInbox = computed(() => import.meta.dev && (data.value?.conversations?.length ?? 0) === 0)
const conversations = computed(() => (isDemoInbox.value ? demoConversations : (data.value?.conversations ?? [])))

const selectedId = ref('')
const messages = ref<InboxMessage[]>([])
const threadItems = ref<ThreadItem[]>([])
const messagesPending = ref(false)
const messagesError = ref('')
const mobileThread = ref(false)
const draft = ref('')
const sending = ref(false)
let loadSeq = 0

const selectedConversation = computed(() => conversations.value.find(conversation => conversation.id === selectedId.value) ?? null)
const conversationQuotes = ref<Array<{id:number; jobId:number; jobTitle:string; amount:number; status:'pending'|'accepted'|'declined'|'withdrawn'; createdAt:string}>>([])
const quoteBusy = ref<number | null>(null)
const counterAmount = ref('')
const counterBusy = ref(false)
const latestPendingQuote = computed(() => conversationQuotes.value.find(q => q.status === 'pending') ?? null)
const acceptedQuote = computed(() => conversationQuotes.value.find(q => q.status === 'accepted') ?? null)


function isMine(message: InboxMessage): boolean {
  if (isDemoInbox.value) return message.senderId !== selectedConversation.value?.proId
  return message.senderId === currentUserId.value
}
function formatMoney(cents: number): string { return `$${(cents / 100).toFixed(0)}` }
function formatDate(value: string): string { return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value)) }
function quoteLabel(status: InboxConversation['quoteStatus']): string { return { pending: 'Quoted', accepted: 'Quote accepted', declined: 'Quote declined', withdrawn: 'Quote withdrawn' }[status] }
function bidStatusLabel(status: 'pending' | 'countered' | 'accepted' | 'declined'): string { return { pending: 'Pending response', countered: 'Countered', accepted: 'Accepted', declined: 'Declined' }[status] }
function bidStatusColor(status: 'pending' | 'countered' | 'accepted' | 'declined'): 'primary' | 'warning' | 'success' | 'neutral' { return { pending: 'primary', countered: 'warning', accepted: 'success', declined: 'neutral' }[status] }

function parseQuoteAmount(body: string): number | null {
  const m = body.match(/\$([0-9][0-9,]*(?:\.[0-9]{2})?)/)
  if (!m) return null
  const n = Number(m[1].replace(/,/g, ''))
  return Number.isFinite(n) ? Math.round(n * 100) : null
}

function buildThreadItems(list: InboxMessage[], conversation: InboxConversation): ThreadItem[] {
  const items: ThreadItem[] = []
  let lastJobId: number | null = null
  for (const message of list) {
    if (message.jobId && message.jobId !== lastJobId) {
      const job = (conversation.jobs ?? []).find(j => j.jobId === message.jobId)
      const label = message.jobTitle || job?.jobTitle || `Job #${message.jobId}`
      const meta = job ? `${quoteLabel(job.quoteStatus)} • ${formatMoney(job.quoteAmount)}` : 'Quote conversation'
      items.push({ kind: 'job', id: `job-${message.jobId}-${message.id}`, label, meta })
      lastJobId = message.jobId
    }
    const isCounter = /^Counter offer:/i.test(message.body)
    const isQuoteMsg = /sent a quote for|accepted the listed budget|I can take this job for/i.test(message.body)
    const amount = (isCounter || isQuoteMsg) ? parseQuoteAmount(message.body) : null
    if (amount && (isCounter || isQuoteMsg)) {
      const from = message.senderId === conversation.proId ? 'pro' : 'customer'
      items.push({ kind: 'bid', id: message.id, from, name: from === 'pro' ? conversation.proName : 'You', amount, note: message.body, createdAt: message.createdAt, status: isCounter ? 'pending' : 'pending' })
    } else {
      items.push({ kind: 'message', message })
    }
  }
  return items
}

async function openConversation(id: string, opts?: { silent?: boolean }) {
  const seq = ++loadSeq
  selectedId.value = id
  mobileThread.value = true
  messagesError.value = ''
  const conversation = conversations.value.find(item => item.id === id)
  if (!conversation) return

  if (isDemoInbox.value) {
    threadItems.value = (demoThreadsByConversation[id] ?? []).map(item => item.kind === 'message' ? { ...item, message: { ...item.message } } : { ...item })
    messages.value = []
    conversationQuotes.value = []
    return
  }

  if (!opts?.silent) messagesPending.value = threadItems.value.length === 0 || selectedId.value !== id
  try {
    const [result, quoteResult] = await Promise.all([
      $fetch<{ messages: InboxMessage[] }>('/api/inbox/messages', { query: { jobId: 0, proId: conversation.proId } }),
      $fetch<{ quotes: typeof conversationQuotes.value }>('/api/inbox/quotes', { query: { proId: conversation.proId } }).catch(() => ({ quotes: [] })),
    ])
    if (seq !== loadSeq) return
    messages.value = result.messages
    threadItems.value = buildThreadItems(result.messages, conversation)
    conversationQuotes.value = quoteResult.quotes || []
    await $fetch('/api/inbox/read', { method: 'POST', body: { jobId: 0, proId: conversation.proId } }).catch(() => null)
    const conv = conversations.value.find(item => item.id === id)
    if (conv) conv.unreadCount = 0
    await Promise.allSettled([refresh(), refreshNuxtData('customer-dashboard')])
  }
  catch (e) { if (seq === loadSeq) messagesError.value = e instanceof Error ? e.message : 'Couldn’t load conversation.' }
  finally { if (seq === loadSeq) messagesPending.value = false }
}

async function acceptQuote(quoteId: number) {
  quoteBusy.value = quoteId
  messagesError.value = ''
  try {
    await $fetch('/api/quotes/accept', { method: 'POST', body: { quoteId } })
    await openConversation(selectedId.value)
    await refresh()
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string }; message?: string }
    messagesError.value = err?.data?.statusMessage || err?.message || 'Could not accept quote.'
  } finally {
    quoteBusy.value = null
  }
}

async function sendCounterOffer() {
  const conversation = selectedConversation.value
  const amount = Math.round(Number(counterAmount.value) * 100)
  if (!conversation || !Number.isFinite(amount) || amount <= 0) return
  counterBusy.value = true
  messagesError.value = ''
  try {
    const body = `Counter offer: $${(amount / 100).toFixed(0)}. Can we do this price?`
    await $fetch('/api/inbox/messages', { method: 'POST', body: { jobId: conversation.jobId, proId: conversation.proId, body } })
    counterAmount.value = ''
    await openConversation(conversation.id)
    await refresh()
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string }; message?: string }
    messagesError.value = err?.data?.statusMessage || err?.message || 'Could not send counter offer.'
  } finally {
    counterBusy.value = false
  }
}

async function sendMessage() {
  const body = draft.value.trim()
  const conversation = selectedConversation.value
  if (!body || !conversation || sending.value) return
  sending.value = true
  messagesError.value = ''

  if (isDemoInbox.value) {
    const msg: InboxMessage = { id: -Date.now(), jobId: conversation.jobId, senderId: currentUserId.value || -999, recipientId: conversation.proId, body, readAt: null, createdAt: new Date().toISOString() }
    threadItems.value = [...threadItems.value, { kind: 'message', message: msg }]
    draft.value = ''
    sending.value = false
    return
  }

  try {
    const result = await $fetch<{ message: InboxMessage }>('/api/inbox/messages', { method: 'POST', body: { jobId: conversation.jobId, proId: conversation.proId, body } })
    draft.value = ''
    if (result?.message) {
      messages.value = [...messages.value, result.message]
      threadItems.value = buildThreadItems(messages.value, conversation)
    }
    refresh().catch(() => null)
  }
  catch (e) { messagesError.value = e instanceof Error ? e.message : 'Couldn’t send message.' }
  finally { sending.value = false }
}

watch(conversations, (list) => {
  if (!list.length) { selectedId.value = ''; messages.value = []; threadItems.value = []; return }
  // keep selectedId stable; don't clear on refresh to avoid UI glitch
}, { immediate: true })

let ws: WebSocket | null = null
function connectInboxWs() {
  if (import.meta.server) return
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  ws = new WebSocket(`${proto}//${window.location.host}/ws/inbox`)
  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(String(event.data)) as { type?: string; message?: InboxMessage }
      if (data?.type !== 'inbox.message' || !data.message) return
      const msg = data.message
      const conv = selectedConversation.value
      if (conv) {
        const belongs = (msg.senderId === currentUserId.value && msg.recipientId === conv.proId) || (msg.senderId === conv.proId && msg.recipientId === currentUserId.value)
        if (belongs && !messages.value.some(m => m.id === msg.id)) {
          messages.value = [...messages.value, msg]
          threadItems.value = buildThreadItems(messages.value, conv)
        }
      }
      refresh().catch(() => null)
    } catch { /* ignore */ }
  }
  ws.onclose = () => { ws = null; setTimeout(() => { if (!ws && import.meta.client) connectInboxWs() }, 2000) }
}

onMounted(connectInboxWs)
onBeforeUnmount(() => { ws?.close(); ws = null })
</script>

<template>
  <DashboardShell active-tab="messages">
    <UAlert v-if="error" class="mb-4" title="Couldn’t load inbox" :description="error.message" color="error" variant="subtle"><template #actions><UButton label="Retry" size="sm" @click="() => refresh()" /></template></UAlert>

    <UCard class="overflow-hidden" :ui="{ body: 'p-0' }">
      <div v-if="pending" class="space-y-3 p-4"><USkeleton v-for="n in 4" :key="n" class="h-16 w-full" /></div>
      <UEmpty v-else-if="!conversations.length" icon="i-lucide-inbox" title="No pros have quoted yet" description="When verified pros respond to your jobs, conversations will appear here." :actions="[{ label: 'Post a job', onClick: openPostJobModal }]" class="p-6" />
      <div v-else class="grid min-h-[calc(100dvh-10.5rem)] lg:min-h-[36rem] lg:grid-cols-[18rem_minmax(0,1fr)]">
        <aside :class="mobileThread ? 'hidden lg:flex lg:flex-col' : 'flex flex-col'" class="min-h-0 border-default lg:border-r" aria-label="Conversations">
          <div class="p-3"><UInput placeholder="Search conversations" icon="i-lucide-search" disabled aria-label="Search conversations" class="w-full" /></div>
          <ul class="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-default p-2 lg:border-t-0">
            <li v-for="conversation in conversations" :key="conversation.id">
              <button type="button" class="mt-1 w-full rounded-lg border border-transparent p-3 text-left transition-colors first:mt-0" :class="selectedId === conversation.id ? 'border-primary/20 bg-primary/10' : 'hover:bg-elevated/60'" @click="openConversation(conversation.id)">
                <div class="flex items-start gap-3">
                  <UAvatar :src="conversation.proAvatar || undefined" :alt="conversation.proName" size="sm" class="mt-0.5 shrink-0" />
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center justify-between gap-2">
                      <p class="truncate text-sm font-semibold text-highlighted">{{ conversation.proName }}</p>
                      <div class="flex shrink-0 items-center gap-1.5">
                        <UBadge v-if="(conversation.jobCount ?? 1) > 1" color="neutral" variant="subtle" size="xs">{{ conversation.jobCount }} jobs</UBadge>
                        <UBadge v-if="conversation.unreadCount" size="xs">{{ conversation.unreadCount }}</UBadge>
                      </div>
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
              <p class="truncate text-xs text-muted">{{ (selectedConversation.jobCount ?? 1) > 1 ? `${selectedConversation.jobCount} job conversations` : selectedConversation.jobTitle }}</p>
            </div>
            <UBadge color="neutral" variant="subtle" class="shrink-0">{{ formatMoney(selectedConversation.quoteAmount) }}</UBadge>
          </header>

          <div class="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4" aria-live="polite">
            <div v-if="messagesPending && !threadItems.length" class="space-y-3">
              <USkeleton class="h-20 w-full max-w-sm" />
              <USkeleton class="ml-auto h-12 w-2/3" />
              <USkeleton class="h-12 w-2/3" />
            </div>

            <UEmpty v-else-if="!threadItems.length" icon="i-lucide-message-circle" title="No messages yet" description="Send a question to this pro. Scope + pricing changes should still be confirmed in your quote." class="my-4" />

            <div v-else class="space-y-3">
              <template v-for="item in threadItems" :key="`${item.kind}-${item.kind === 'message' ? item.message.id : item.id}`">
                <div v-if="item.kind === 'job'" class="flex items-center gap-3 py-1">
                  <div class="h-px flex-1 bg-default" />
                  <div class="max-w-[85%] rounded-full border border-default bg-elevated/60 px-3 py-1 text-center">
                    <p class="truncate text-[11px] font-medium text-highlighted">{{ item.label }}</p>
                    <p v-if="item.meta" class="text-[10px] text-muted">{{ item.meta }}</p>
                  </div>
                  <div class="h-px flex-1 bg-default" />
                </div>

                <div v-else-if="item.kind === 'bid'" class="flex" :class="item.from === 'customer' ? 'justify-end' : 'justify-start'">
                  <div class="w-full max-w-md rounded-xl border p-3 sm:p-4" :class="item.from === 'customer' ? 'border-primary/25 bg-primary/5' : 'border-default bg-elevated/40'">
                    <div class="flex flex-wrap items-start justify-between gap-2">
                      <div class="min-w-0">
                        <p class="text-[11px] font-medium uppercase tracking-wide" :class="item.from === 'customer' ? 'text-primary' : 'text-muted'">{{ item.from === 'customer' ? 'Counter offer' : 'Quote / Bid' }}</p>
                        <p class="mt-1 text-sm font-semibold text-highlighted">{{ item.name }}</p>
                      </div>
                      <UBadge :color="bidStatusColor(item.status)" variant="subtle" size="xs">{{ bidStatusLabel(item.status) }}</UBadge>
                    </div>
                    <p class="mt-3 text-2xl font-semibold tracking-tight text-highlighted">{{ formatMoney(item.amount) }}</p>
                    <p v-if="item.note" class="mt-2 text-sm leading-relaxed text-muted">{{ item.note }}</p>
                    <p class="mt-3 text-[11px] text-muted">{{ formatDate(item.createdAt) }}</p>
                  </div>
                </div>

                <div v-else-if="item.kind === 'deal'" class="py-1">
                  <div class="rounded-xl border border-success/25 bg-success/5 p-4">
                    <div class="flex flex-wrap items-start justify-between gap-3">
                      <div class="flex min-w-0 items-start gap-3">
                        <span class="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-success/10 text-success ring-1 ring-inset ring-success/20">
                          <UIcon name="i-lucide-handshake" class="size-4" aria-hidden="true" />
                        </span>
                        <div class="min-w-0">
                          <p class="text-sm font-semibold text-highlighted">Deal agreed</p>
                          <p class="mt-1 text-sm text-muted">{{ item.customerLabel }} and {{ item.proName }} agreed on <span class="font-semibold text-highlighted">{{ formatMoney(item.amount) }}</span>.</p>
                          <p v-if="item.note" class="mt-1 text-xs text-muted">{{ item.note }}</p>
                        </div>
                      </div>
                      <UBadge color="success" variant="subtle">Closed</UBadge>
                    </div>
                    <p class="mt-3 text-[11px] text-muted">{{ formatDate(item.createdAt) }}</p>
                  </div>
                </div>

                <p v-else class="flex" :class="isMine(item.message) ? 'justify-end' : 'justify-start'">
                  <span class="max-w-[85%] rounded-md px-3 py-2 text-sm leading-relaxed sm:max-w-[75%]" :class="isMine(item.message) ? 'bg-primary text-inverted' : 'bg-muted text-highlighted'">
                    <span class="block whitespace-pre-wrap break-words">{{ item.message.body }}</span>
                    <span class="mt-1 block text-[10px] opacity-70">{{ formatDate(item.message.createdAt) }}</span>
                  </span>
                </p>
              </template>
            </div>

            <p v-if="messagesPending && threadItems.length" class="text-xs text-muted">Updating conversation…</p>
            <UAlert v-if="messagesError" title="Message issue" :description="messagesError" color="error" variant="subtle" />
          </div>

          <div v-if="latestPendingQuote || acceptedQuote" class="border-t border-default p-3 bg-elevated/20">
            <div v-if="acceptedQuote" class="rounded-lg border border-success/25 bg-success/5 p-3">
              <p class="text-sm font-medium text-highlighted">Deal agreed</p>
              <p class="mt-1 text-xs text-muted">Accepted quote: {{ formatMoney(acceptedQuote.amount) }} for “{{ acceptedQuote.jobTitle }}”.</p>
            </div>
            <div v-else-if="latestPendingQuote" class="space-y-3 rounded-lg border border-default bg-default p-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p class="text-sm font-medium text-highlighted">Latest quote: {{ formatMoney(latestPendingQuote.amount) }}</p>
                  <p class="text-xs text-muted">{{ latestPendingQuote.jobTitle }}</p>
                </div>
                <UButton size="xs" color="primary" label="Accept quote" :loading="quoteBusy === latestPendingQuote.id" @click="acceptQuote(latestPendingQuote.id)" />
              </div>
              <div class="flex items-end gap-2">
                <UFormField label="Counter offer (USD)" class="flex-1">
                  <UInput v-model="counterAmount" type="number" min="1" step="1" placeholder="e.g. 150" />
                </UFormField>
                <UButton size="sm" color="neutral" variant="outline" label="Send counter" :loading="counterBusy" :disabled="!counterAmount" @click="sendCounterOffer" />
              </div>
            </div>
          </div>

          <UForm class="border-t border-default p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:pb-3" :state="{ body: draft }" @submit="sendMessage">
            <UFormField name="body" label="Message" class="sr-only"><span class="sr-only">Message</span></UFormField>
            <div class="flex items-center gap-2">
              <UTextarea v-model="draft" name="body" placeholder="Ask about scope, timing, materials…" :rows="1" :maxrows="4" autoresize maxlength="5000" class="flex-1" :disabled="sending" />
              <UButton type="submit" icon="i-lucide-send" label="Send" size="sm" class="shrink-0" :loading="sending" :disabled="sending || !draft.trim()" />
            </div>
          </UForm>
        </section>
        <div v-else class="hidden items-center justify-center p-6 text-center text-sm text-muted lg:flex">Select a conversation.</div>
      </div>
    </UCard>
  </DashboardShell>
</template>
