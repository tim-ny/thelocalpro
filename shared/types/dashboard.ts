export type DashboardJobStatus = 'active' | 'quoted' | 'in_progress' | 'completed' | 'cancelled'

export interface DashboardJobAttachment {
  id: string
  name: string
  url: string
  mimeType: string
  sizeBytes: number
}

export interface DashboardJob {
  id: string
  title: string
  categorySlug: string | null
  description: string
  location: string | null
  budgetMinCents: number | null
  budgetMaxCents: number | null
  preferredTiming: string | null
  status: DashboardJobStatus
  createdAt: string
  updatedAt: string
  attachments?: DashboardJobAttachment[]
  // Demo-only extras used by the customer job cards.
  matchedPros?: number
}

export interface DashboardMessage {
  id: string
  jobId: string | null
  senderId: string
  recipientId: string
  body: string
  readAt: string | null
  createdAt: string
}

export interface DashboardProfile {
  id: string
  email: string
  name: string | null
  phone: string | null
  location: string | null
  avatarUrl: string | null
  role: 'customer' | 'pro' | 'admin'
  emailVerified: boolean
  phoneVerified: boolean
  marketingOptIn: boolean
  memberSince: string | null
}

export interface DashboardResponse {
  profile: DashboardProfile
  activeJobs: DashboardJob[]
  quotedJobs: DashboardJob[]
  inProgressJobs: DashboardJob[]
  recentMessages: DashboardMessage[]
  stats: { active: number; quoted: number; inProgress: number; unreadMessages: number }
}
