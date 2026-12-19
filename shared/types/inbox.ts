export interface InboxConversation {
  id: string
  jobId: number
  jobTitle: string
  jobStatus?: 'active' | 'quoted' | 'in_progress' | 'completed' | 'cancelled'
  proId: number
  customerId?: number
  proName: string
  proAvatar: string | null
  quoteAmount: number
  quoteStatus: 'pending' | 'accepted' | 'declined' | 'withdrawn'
  quoteCreatedAt: string
  lastMessageBody: string | null
  lastMessageAt: string | null
  unreadCount: number
  jobCount?: number
  jobs?: Array<{
    jobId: number
    jobTitle: string
    jobStatus: 'active' | 'quoted' | 'in_progress' | 'completed' | 'cancelled'
    quoteAmount: number
    quoteStatus: 'pending' | 'accepted' | 'declined' | 'withdrawn'
    quoteCreatedAt: string
  }>
}

export interface InboxMessage {
  id: number
  jobId: number | null
  jobTitle?: string | null
  senderId: number
  recipientId: number
  body: string
  readAt: string | null
  createdAt: string
}
