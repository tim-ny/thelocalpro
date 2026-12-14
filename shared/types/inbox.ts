export interface InboxConversation {
  id: string
  jobId: number
  jobTitle: string
  proId: number
  proName: string
  proAvatar: string | null
  quoteAmount: number
  quoteStatus: 'pending' | 'accepted' | 'declined' | 'withdrawn'
  quoteCreatedAt: string
  lastMessageBody: string | null
  lastMessageAt: string | null
  unreadCount: number
}

export interface InboxMessage {
  id: number
  jobId: number | null
  senderId: number
  recipientId: number
  body: string
  readAt: string | null
  createdAt: string
}
