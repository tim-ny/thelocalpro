import { relations } from 'drizzle-orm'
import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/pg-core'

/**
 * TheLocalPro database schema.
 *
 * Laravel-style naming: incrementing IDs, snake_case columns, and concise table names.
 */

export const userRoleEnum = pgEnum('user_role', ['customer', 'business', 'admin'])
export const jobStatusEnum = pgEnum('job_status', ['active', 'quoted', 'in_progress', 'completed', 'cancelled'])
export const quoteStatusEnum = pgEnum('quote_status', ['pending', 'accepted', 'declined', 'withdrawn'])
export const verificationChannelEnum = pgEnum('verification_channel', ['email', 'phone'])
export const spPlanEnum = pgEnum('sp_plan', ['free', 'promoted'])
export const businessMemberRoleEnum = pgEnum('business_member_role', ['owner', 'assistant'])

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
const updatedAt = () =>
  timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date())

export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 255 }),
    email: varchar('email', { length: 320 }).notNull().unique(),
    role: userRoleEnum('role').notNull().default('customer'),
    avatar: text('avatar'),
    password: text('password'),
    phone: varchar('phone', { length: 50 }),
    location: varchar('location', { length: 255 }),
    emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }),
    phoneVerifiedAt: timestamp('phone_verified_at', { withTimezone: true }),
    marketingOptIn: boolean('marketing_opt_in').notNull().default(false),
    kycStatus: varchar('kyc_status', { length: 20 }).notNull().default('unverified'),
    kycNote: text('kyc_note'),
    isDisabled: boolean('is_disabled').notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('users_role_created_at_index').on(table.role, table.createdAt),
    index('users_email_verified_at_index').on(table.emailVerifiedAt),
    index('users_phone_verified_at_index').on(table.phoneVerifiedAt),
    index('users_created_at_index').on(table.createdAt),
  ],
)

export const verificationCodes = pgTable(
  'verification_codes',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    channel: verificationChannelEnum('channel').notNull(),
    target: varchar('target', { length: 320 }).notNull(),
    codeHash: varchar('code_hash', { length: 64 }).notNull(),
    attempts: integer('attempts').notNull().default(0),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (table) => [
    index('verification_codes_user_id_channel_used_at_index').on(table.userId, table.channel, table.usedAt),
    index('verification_codes_channel_target_used_at_index').on(table.channel, table.target, table.usedAt),
    index('verification_codes_code_hash_index').on(table.codeHash),
    index('verification_codes_expires_at_index').on(table.expiresAt),
    index('verification_codes_created_at_index').on(table.createdAt),
  ],
)

export const passwordResetTokens = pgTable(
  'password_reset_tokens',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 64 }).notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (table) => [
    index('password_reset_tokens_user_id_used_at_index').on(table.userId, table.usedAt),
    index('password_reset_tokens_token_hash_index').on(table.tokenHash),
    index('password_reset_tokens_expires_at_index').on(table.expiresAt),
  ],
)

export const locations = pgTable(
  'locations',
  {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 255 }).notNull(), // e.g. "ALBecq, Guernsey, GY5"
    town: varchar('town', { length: 120 }).notNull(),
    country: varchar('country', { length: 10 }).notNull(), // code like GB/GG
    region: varchar('region', { length: 120 }),
    latitude: text('latitude').notNull(),
    longitude: text('longitude').notNull(),
    postcode: varchar('postcode', { length: 20 }),
    isDisabled: boolean('is_disabled').notNull().default(false),
    createdAt: createdAt(),
  },
  (table) => [
    index('locations_name_index').on(table.name),
    index('locations_town_index').on(table.town),
    index('locations_country_index').on(table.country),
    index('locations_postcode_index').on(table.postcode),
    index('locations_created_at_index').on(table.createdAt),
  ],
)

export const workCategories = pgTable(
  'work_categories',
  {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 120 }).notNull(),
    slug: varchar('slug', { length: 120 }).notNull().unique(),
    description: text('description'),
    isActive: boolean('is_active').notNull().default(true),
    isDisabled: boolean('is_disabled').notNull().default(false),
    createdAt: createdAt(),
  },
  (table) => [
    index('work_categories_name_index').on(table.name),
    index('work_categories_active_index').on(table.isActive),
  ],
)

export const workServices = pgTable(
  'work_services',
  {
    id: serial('id').primaryKey(),
    categoryId: integer('category_id').notNull().references(() => workCategories.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 160 }).notNull(),
    slug: varchar('slug', { length: 160 }).notNull(),
    description: text('description'),
    isActive: boolean('is_active').notNull().default(true),
    isDisabled: boolean('is_disabled').notNull().default(false),
    createdAt: createdAt(),
  },
  (table) => [
    uniqueIndex('work_services_category_id_slug_unique').on(table.categoryId, table.slug),
    index('work_services_category_id_index').on(table.categoryId),
    index('work_services_name_index').on(table.name),
    index('work_services_active_index').on(table.isActive),
  ],
)

export const businesses = pgTable(
  'businesses',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
    businessName: varchar('business_name', { length: 180 }).notNull(),
    slug: varchar('slug', { length: 220 }).unique(),
    logo: text('logo'),
    coverImage: text('cover_image'),
    categoryId: integer('category_id').references(() => workCategories.id, { onDelete: 'set null' }),
    description: text('description'),
    locationId: integer('location_id').references(() => locations.id, { onDelete: 'set null' }),
    location: varchar('location', { length: 255 }).notNull(),
    serviceRadiusKm: integer('service_radius_km').notNull().default(5),
    serviceIds: text('service_ids').notNull().default('[]'), // JSON number[] (specializations/services)
    yearsInBusiness: integer('years_in_business'),
    website: varchar('website', { length: 255 }),
    businessEmail: varchar('business_email', { length: 320 }),
    ownerName: varchar('owner_name', { length: 180 }).notNull(),
    ownerEmail: varchar('owner_email', { length: 320 }).notNull(),
    ownerPhone: varchar('owner_phone', { length: 50 }).notNull(),
    licenseNumber: varchar('license_number', { length: 120 }),
    insuranceProvider: varchar('insurance_provider', { length: 180 }),
    verificationStatus: varchar('verification_status', { length: 20 }).notNull().default('unverified'),
    verificationNote: text('verification_note'),
    backgroundCheckStatus: varchar('background_check_status', { length: 20 }).notNull().default('not_started'),
    isDisabled: boolean('is_disabled').notNull().default(false),
    onboardingCompletedAt: timestamp('onboarding_completed_at', { withTimezone: true }),
    plan: spPlanEnum('plan').notNull().default('free'),
    promotedUntil: timestamp('promoted_until', { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('businesses_user_id_index').on(table.userId),
    index('businesses_category_id_index').on(table.categoryId),
    index('businesses_location_id_index').on(table.locationId),
    index('businesses_plan_index').on(table.plan),
    index('businesses_created_at_index').on(table.createdAt),
  ],
)

export const authRateLimits = pgTable(
  'auth_rate_limits',
  {
    key: varchar('key', { length: 255 }).primaryKey(),
    attempts: integer('attempts').notNull().default(0),
    windowStartedAt: timestamp('window_started_at', { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('auth_rate_limits_expires_at_index').on(table.expiresAt),
    index('auth_rate_limits_updated_at_index').on(table.updatedAt),
  ],
)

export const jobs = pgTable(
  'jobs',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 180 }).notNull(),
    category: varchar('category', { length: 80 }),
    specialization: varchar('specialization', { length: 160 }),
    description: text('description').notNull(),
    location: varchar('location', { length: 255 }),
    budgetMin: integer('budget_min'),
    budgetMax: integer('budget_max'),
    preferredTiming: varchar('preferred_timing', { length: 50 }),
    status: jobStatusEnum('status').notNull().default('active'),
    isDisabled: boolean('is_disabled').notNull().default(false),
    requestedProUserId: integer('requested_pro_user_id').references(() => users.id, { onDelete: 'set null' }),
    requestedBusinessId: integer('requested_business_id').references(() => businesses.id, { onDelete: 'set null' }),
    customerCompletedAt: timestamp('customer_completed_at', { withTimezone: true }),
    proCompletedAt: timestamp('pro_completed_at', { withTimezone: true }),
    cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('jobs_user_id_status_created_at_index').on(table.userId, table.status, table.createdAt),
    index('jobs_user_id_updated_at_index').on(table.userId, table.updatedAt),
    index('jobs_status_created_at_index').on(table.status, table.createdAt),
    index('jobs_category_status_index').on(table.category, table.status),
    index('jobs_created_at_index').on(table.createdAt),
  ],
)

export const jobAttachments = pgTable(
  'job_attachments',
  {
    id: serial('id').primaryKey(),
    jobId: integer('job_id').notNull().references(() => jobs.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 255 }).notNull(),
    url: text('url').notNull(),
    mimeType: varchar('mime_type', { length: 120 }).notNull(),
    size: integer('size').notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    index('job_attachments_job_id_created_at_index').on(table.jobId, table.createdAt),
    index('job_attachments_created_at_index').on(table.createdAt),
  ],
)

export const quotes = pgTable(
  'quotes',
  {
    id: serial('id').primaryKey(),
    jobId: integer('job_id').notNull().references(() => jobs.id, { onDelete: 'cascade' }),
    proId: integer('pro_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
    amount: integer('amount').notNull(),
    status: quoteStatusEnum('status').notNull().default('pending'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex('quotes_job_id_pro_id_unique').on(table.jobId, table.proId),
    index('quotes_job_id_status_created_at_index').on(table.jobId, table.status, table.createdAt),
    index('quotes_pro_id_created_at_index').on(table.proId, table.createdAt),
    index('quotes_status_created_at_index').on(table.status, table.createdAt),
  ],
)

export const messages = pgTable(
  'messages',
  {
    id: serial('id').primaryKey(),
    jobId: integer('job_id').references(() => jobs.id, { onDelete: 'cascade' }),
    senderId: integer('sender_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    recipientId: integer('recipient_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    body: varchar('body', { length: 5000 }).notNull(),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (table) => [
    index('messages_recipient_id_read_at_created_at_index').on(table.recipientId, table.readAt, table.createdAt),
    index('messages_sender_id_created_at_index').on(table.senderId, table.createdAt),
    index('messages_recipient_id_created_at_index').on(table.recipientId, table.createdAt),
    index('messages_job_id_created_at_index').on(table.jobId, table.createdAt),
    index('messages_created_at_index').on(table.createdAt),
  ],
)

export const usersRelations = relations(users, ({ many, one }) => ({
  jobs: many(jobs),
  sentMessages: many(messages, { relationName: 'sender' }),
  receivedMessages: many(messages, { relationName: 'recipient' }),
  verificationCodes: many(verificationCodes),
  business: one(businesses),
}))

export const verificationCodesRelations = relations(verificationCodes, ({ one }) => ({
  user: one(users, { fields: [verificationCodes.userId], references: [users.id] }),
}))

export const businessInvites = pgTable(
  'business_invites',
  {
    id: serial('id').primaryKey(),
    businessId: integer('business_id').notNull().references(() => businesses.id, { onDelete: 'cascade' }),
    email: varchar('email', { length: 320 }).notNull(),
    name: varchar('name', { length: 255 }),
    phone: varchar('phone', { length: 50 }),
    tokenHash: varchar('token_hash', { length: 64 }).notNull(),
    memberRole: businessMemberRoleEnum('member_role').notNull().default('assistant'),
    canManageBusiness: boolean('can_manage_business').notNull().default(false),
    canManageJobs: boolean('can_manage_jobs').notNull().default(true),
    canMessage: boolean('can_message').notNull().default(true),
    canViewFinancials: boolean('can_view_financials').notNull().default(false),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    acceptedAt: timestamp('accepted_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (table) => [
    index('business_invites_business_id_index').on(table.businessId),
    index('business_invites_email_index').on(table.email),
    index('business_invites_token_hash_index').on(table.tokenHash),
  ],
)

export const businessMembers = pgTable(
  'business_members',
  {
    id: serial('id').primaryKey(),
    businessId: integer('business_id').notNull().references(() => businesses.id, { onDelete: 'cascade' }),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    memberRole: businessMemberRoleEnum('member_role').notNull().default('assistant'),
    canManageBusiness: boolean('can_manage_business').notNull().default(false),
    canManageJobs: boolean('can_manage_jobs').notNull().default(true),
    canMessage: boolean('can_message').notNull().default(true),
    canViewFinancials: boolean('can_view_financials').notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex('business_members_user_id_unique').on(table.userId), // assistant belongs to one business
    uniqueIndex('business_members_business_id_user_id_unique').on(table.businessId, table.userId),
    index('business_members_business_id_index').on(table.businessId),
    index('business_members_role_index').on(table.memberRole),
  ],
)

export const jobMatches = pgTable(
  'job_matches',
  {
    id: serial('id').primaryKey(),
    jobId: integer('job_id').notNull().references(() => jobs.id, { onDelete: 'cascade' }),
    businessId: integer('business_id').notNull().references(() => businesses.id, { onDelete: 'cascade' }),
    distanceKm: integer('distance_km'),
    score: integer('score').notNull().default(0),
    createdAt: createdAt(),
  },
  (table) => [
    uniqueIndex('job_matches_job_id_business_id_unique').on(table.jobId, table.businessId),
    index('job_matches_job_id_index').on(table.jobId),
    index('job_matches_business_id_index').on(table.businessId),
    index('job_matches_created_at_index').on(table.createdAt),
  ],
)

export const businessesRelations = relations(businesses, ({ one }) => ({
  user: one(users, { fields: [businesses.userId], references: [users.id] }),
  category: one(workCategories, { fields: [businesses.categoryId], references: [workCategories.id] }),
  locationRef: one(locations, { fields: [businesses.locationId], references: [locations.id] }),
}))

export const workCategoriesRelations = relations(workCategories, ({ many }) => ({
  services: many(workServices),
}))

export const workServicesRelations = relations(workServices, ({ one }) => ({
  category: one(workCategories, { fields: [workServices.categoryId], references: [workCategories.id] }),
}))

export const jobsRelations = relations(jobs, ({ one, many }) => ({
  customer: one(users, { fields: [jobs.userId], references: [users.id] }),
  quotes: many(quotes),
  messages: many(messages),
  attachments: many(jobAttachments),
}))

export const jobAttachmentsRelations = relations(jobAttachments, ({ one }) => ({
  job: one(jobs, { fields: [jobAttachments.jobId], references: [jobs.id] }),
}))

export const quotesRelations = relations(quotes, ({ one }) => ({
  job: one(jobs, { fields: [quotes.jobId], references: [jobs.id] }),
  pro: one(users, { fields: [quotes.proId], references: [users.id] }),
}))

export const messagesRelations = relations(messages, ({ one }) => ({
  job: one(jobs, { fields: [messages.jobId], references: [jobs.id] }),
  sender: one(users, { fields: [messages.senderId], references: [users.id], relationName: 'sender' }),
  recipient: one(users, { fields: [messages.recipientId], references: [users.id], relationName: 'recipient' }),
}))

export const reviews = pgTable(
  'reviews',
  {
    id: serial('id').primaryKey(),
    jobId: integer('job_id').notNull().references(() => jobs.id, { onDelete: 'cascade' }).unique(),
    customerId: integer('customer_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    proId: integer('pro_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    rating: integer('rating').notNull(),
    comment: text('comment'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('reviews_pro_id_created_at_index').on(table.proId, table.createdAt),
    index('reviews_customer_id_created_at_index').on(table.customerId, table.createdAt),
  ],
)

export const notifications = pgTable(
  'notifications',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    type: varchar('type', { length: 80 }).notNull(),
    title: varchar('title', { length: 180 }).notNull(),
    body: text('body'),
    href: varchar('href', { length: 255 }),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (table) => [
    index('notifications_user_id_read_at_created_at_index').on(table.userId, table.readAt, table.createdAt),
  ],
)

export const customerReviews = pgTable(
  'customer_reviews',
  {
    id: serial('id').primaryKey(),
    jobId: integer('job_id').notNull().references(() => jobs.id, { onDelete: 'cascade' }).unique(),
    proId: integer('pro_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    customerId: integer('customer_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    rating: integer('rating').notNull(),
    comment: text('comment'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('customer_reviews_customer_id_created_at_index').on(table.customerId, table.createdAt),
    index('customer_reviews_pro_id_created_at_index').on(table.proId, table.createdAt),
  ],
)

export const savedPros = pgTable(
  'saved_pros',
  {
    id: serial('id').primaryKey(),
    customerId: integer('customer_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    businessId: integer('business_id').notNull().references(() => businesses.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
  },
  (table) => [
    uniqueIndex('saved_pros_customer_id_business_id_unique').on(table.customerId, table.businessId),
    index('saved_pros_customer_id_created_at_index').on(table.customerId, table.createdAt),
  ],
)

export const bookings = pgTable(
  'bookings',
  {
    id: serial('id').primaryKey(),
    jobId: integer('job_id').notNull().references(() => jobs.id, { onDelete: 'cascade' }),
    proId: integer('pro_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    customerId: integer('customer_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    scheduledAt: timestamp('scheduled_at', { withTimezone: true }).notNull(),
    note: text('note'),
    status: varchar('status', { length: 20 }).notNull().default('proposed'), // proposed | confirmed | cancelled
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('bookings_job_id_created_at_index').on(table.jobId, table.createdAt),
  ],
)

export const supportTickets = pgTable(
  'support_tickets',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    jobId: integer('job_id').references(() => jobs.id, { onDelete: 'set null' }),
    category: varchar('category', { length: 60 }).notNull().default('general'),
    subject: varchar('subject', { length: 180 }).notNull(),
    message: text('message').notNull(),
    status: varchar('status', { length: 20 }).notNull().default('open'), // open | in_review | resolved | closed
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('support_tickets_user_id_created_at_index').on(table.userId, table.createdAt),
  ],
)

export const jobEvents = pgTable(
  'job_events',
  {
    id: serial('id').primaryKey(),
    jobId: integer('job_id').notNull().references(() => jobs.id, { onDelete: 'cascade' }),
    actorUserId: integer('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    type: varchar('type', { length: 60 }).notNull(),
    fromStatus: varchar('from_status', { length: 20 }),
    toStatus: varchar('to_status', { length: 20 }),
    note: text('note'),
    createdAt: createdAt(),
  },
  (table) => [
    index('job_events_job_id_created_at_index').on(table.jobId, table.createdAt),
  ],
)

export const supportTicketMessages = pgTable(
  'support_ticket_messages',
  {
    id: serial('id').primaryKey(),
    ticketId: integer('ticket_id').notNull().references(() => supportTickets.id, { onDelete: 'cascade' }),
    senderUserId: integer('sender_user_id').references(() => users.id, { onDelete: 'set null' }),
    senderRole: varchar('sender_role', { length: 20 }).notNull().default('user'),
    body: text('body').notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    index('support_ticket_messages_ticket_id_created_at_index').on(table.ticketId, table.createdAt),
  ],
)

export const proAvailability = pgTable(
  'pro_availability',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    dayOfWeek: integer('day_of_week').notNull(), // 0=Sun
    startTime: varchar('start_time', { length: 5 }).notNull(),
    endTime: varchar('end_time', { length: 5 }).notNull(),
    enabled: boolean('enabled').notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('pro_availability_user_id_index').on(table.userId),
  ],
)

export const proClientNotes = pgTable(
  'pro_client_notes',
  {
    id: serial('id').primaryKey(),
    proUserId: integer('pro_user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    customerUserId: integer('customer_user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    note: text('note').notNull(),
    followUpAt: timestamp('follow_up_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (table) => [
    index('pro_client_notes_pro_user_id_customer_user_id_index').on(table.proUserId, table.customerUserId),
  ],
)

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Job = typeof jobs.$inferSelect
export type Quote = typeof quotes.$inferSelect
export type Message = typeof messages.$inferSelect
export type VerificationCode = typeof verificationCodes.$inferSelect

export type JobMatch = typeof jobMatches.$inferSelect
export type NewJobMatch = typeof jobMatches.$inferInsert

export type BusinessMember = typeof businessMembers.$inferSelect
export type NewBusinessMember = typeof businessMembers.$inferInsert

export type BusinessInvite = typeof businessInvites.$inferSelect
export type Review = typeof reviews.$inferSelect
export type NewReview = typeof reviews.$inferInsert
export type Notification = typeof notifications.$inferSelect
export type NewNotification = typeof notifications.$inferInsert
