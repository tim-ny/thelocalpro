export type DashboardJobStatus = 'active' | 'quoted' | 'in_progress' | 'completed' | 'cancelled'

export interface DashboardJobAttachment {
  id: number
  name: string
  url: string
  mimeType: string
  size: number
}

export interface DashboardJobQuote {
  id: number
  proId: number
  proName: string | null
  businessName: string | null
  amount: number
  status: 'pending' | 'accepted' | 'declined' | 'withdrawn'
  createdAt: string
}

export interface DashboardJob {
  id: number
  title: string
  category: string | null
  description: string
  location: string | null
  budgetMin: number | null
  budgetMax: number | null
  preferredTiming: string | null
  status: DashboardJobStatus
  createdAt: string
  updatedAt: string
  cancelledAt?: string | null
  attachments?: DashboardJobAttachment[]
  quotes?: DashboardJobQuote[]
  quoteCount?: number
  // Demo-only extras used by the customer job cards.
  matchedPros?: number
  // Pro-facing context for jobs the business has quoted/handled.
  myQuoteAmount?: number | null
  myQuoteStatus?: DashboardJobQuote['status'] | null
}

export interface DashboardMessage {
  id: number
  jobId: number | null
  senderId: number
  recipientId: number
  body: string
  readAt: string | null
  createdAt: string
}

export interface DashboardProfile {
  id: number
  email: string
  name: string | null
  phone: string | null
  location: string | null
  avatar: string | null
  role: 'customer' | 'business'
  emailVerified: boolean
  phoneVerified: boolean
  marketingOptIn: boolean
  memberSince: string | null
}

export interface DashboardStats {
  active: number
  quoted: number
  inProgress: number
  unreadMessages: number
}

export interface DashboardResponse {
  profile: DashboardProfile
  activeJobs: DashboardJob[]
  quotedJobs: DashboardJob[]
  inProgressJobs: DashboardJob[]
  cancelledJobs: DashboardJob[]
  allJobs: DashboardJob[]
  recentMessages: DashboardMessage[]
  stats: DashboardStats
}
