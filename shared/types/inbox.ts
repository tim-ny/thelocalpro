export interface InboxConversation {
  id: string
  jobId: string
  jobTitle: string
  proId: string
  proName: string
  proAvatarUrl: string | null
  quoteAmountCents: number
  quoteStatus: 'pending' | 'accepted' | 'declined' | 'withdrawn'
  quoteCreatedAt: string
  lastMessageBody: string | null
  lastMessageAt: string | null
  unreadCount: number
}

export interface InboxMessage {
  id: string
  jobId: string | null
  senderId: string
  recipientId: string
  body: string
  readAt: string | null
  createdAt: string
}
