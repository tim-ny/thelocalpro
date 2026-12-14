export type DashboardJobStatus = 'active' | 'quoted' | 'in_progress' | 'completed' | 'cancelled'

export interface DashboardJobAttachment {
  id: number
  name: string
  url: string
  mimeType: string
  size: number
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
  attachments?: DashboardJobAttachment[]
  // Demo-only extras used by the customer job cards.
  matchedPros?: number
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
  role: 'customer' | 'pro' | 'admin'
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
  recentMessages: DashboardMessage[]
  stats: DashboardStats
}
