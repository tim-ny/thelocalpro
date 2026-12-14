import { relations } from 'drizzle-orm'
import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

/**
 * TheLocalPro database schema.
 *
 * Customer accounts use email + scrypt password hashes + sealed Nuxt sessions.
 * Verification + rate-limit tables + scalable job/quote/message foundations are
 * included; service-provider registration will extend pro-specific tables.
 */

export const userRoleEnum = pgEnum('user_role', ['customer', 'pro', 'admin'])
export const jobStatusEnum = pgEnum('job_status', ['active', 'quoted', 'in_progress', 'completed', 'cancelled'])
export const quoteStatusEnum = pgEnum('quote_status', ['pending', 'accepted', 'declined', 'withdrawn'])

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
const updatedAt = () =>
  timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date())

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: varchar('email', { length: 320 }).notNull().unique(),
    name: varchar('name', { length: 255 }),
    role: userRoleEnum('role').notNull().default('customer'),
    avatarUrl: text('avatar_url'),
    passwordHash: text('password_hash'),
    phone: varchar('phone', { length: 50 }),
    location: varchar('location', { length: 255 }),
    emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }),
    phoneVerifiedAt: timestamp('phone_verified_at', { withTimezone: true }),
    termsAcceptedAt: timestamp('terms_accepted_at', { withTimezone: true }),
    marketingOptIn: boolean('marketing_opt_in').notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  table => [
    index('users_role_created_idx').on(table.role, table.createdAt),
    index('users_email_verified_idx').on(table.emailVerifiedAt),
    index('users_phone_verified_idx').on(table.phoneVerifiedAt),
  ],
)

export const emailVerificationTokens = pgTable(
  'email_verification_tokens',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 64 }).notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    consumedAt: timestamp('consumed_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  table => [
    index('email_verification_user_idx').on(table.userId, table.consumedAt, table.expiresAt),
    index('email_verification_expires_idx').on(table.expiresAt),
  ],
)

export const phoneVerificationChallenges = pgTable(
  'phone_verification_challenges',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    phone: varchar('phone', { length: 50 }).notNull(),
    codeHash: varchar('code_hash', { length: 64 }).notNull(),
    attempts: integer('attempts').notNull().default(0),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    consumedAt: timestamp('consumed_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  table => [
    index('phone_verification_user_idx').on(table.userId, table.consumedAt, table.expiresAt),
    index('phone_verification_expires_idx').on(table.expiresAt),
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
  table => [index('auth_rate_limits_expires_idx').on(table.expiresAt)],
)

export const jobs = pgTable(
  'jobs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    customerId: uuid('customer_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 180 }).notNull(),
    categorySlug: varchar('category_slug', { length: 80 }),
    description: text('description').notNull(),
    location: varchar('location', { length: 255 }),
    budgetMinCents: integer('budget_min_cents'),
    budgetMaxCents: integer('budget_max_cents'),
    preferredTiming: varchar('preferred_timing', { length: 50 }),
    status: jobStatusEnum('status').notNull().default('active'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  table => [
    index('jobs_customer_status_created_idx').on(table.customerId, table.status, table.createdAt),
    index('jobs_customer_updated_idx').on(table.customerId, table.updatedAt),
    index('jobs_status_created_idx').on(table.status, table.createdAt),
    index('jobs_category_status_idx').on(table.categorySlug, table.status),
  ],
)

export const jobAttachments = pgTable(
  'job_attachments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    jobId: uuid('job_id').notNull().references(() => jobs.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 255 }).notNull(),
    url: text('url').notNull(),
    mimeType: varchar('mime_type', { length: 120 }).notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    createdAt: createdAt(),
  },
  table => [
    index('job_attachments_job_created_idx').on(table.jobId, table.createdAt),
  ],
)

export const quotes = pgTable(
  'quotes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    jobId: uuid('job_id').notNull().references(() => jobs.id, { onDelete: 'cascade' }),
    proId: uuid('pro_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
    amountCents: integer('amount_cents').notNull(),
    status: quoteStatusEnum('status').notNull().default('pending'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  table => [
    uniqueIndex('quotes_job_pro_unique').on(table.jobId, table.proId),
    index('quotes_job_status_created_idx').on(table.jobId, table.status, table.createdAt),
    index('quotes_pro_created_idx').on(table.proId, table.createdAt),
  ],
)

export const messages = pgTable(
  'messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    jobId: uuid('job_id').references(() => jobs.id, { onDelete: 'cascade' }),
    senderId: uuid('sender_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    recipientId: uuid('recipient_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    body: varchar('body', { length: 5000 }).notNull(),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  table => [
    index('messages_recipient_unread_created_idx').on(table.recipientId, table.readAt, table.createdAt),
    index('messages_sender_created_idx').on(table.senderId, table.createdAt),
    index('messages_recipient_created_idx').on(table.recipientId, table.createdAt),
    index('messages_job_created_idx').on(table.jobId, table.createdAt),
  ],
)

export const usersRelations = relations(users, ({ many }) => ({
  customerJobs: many(jobs),
  sentMessages: many(messages, { relationName: 'sender' }),
  receivedMessages: many(messages, { relationName: 'recipient' }),
}))

export const jobsRelations = relations(jobs, ({ one, many }) => ({
  customer: one(users, { fields: [jobs.customerId], references: [users.id] }),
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

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Job = typeof jobs.$inferSelect
export type Quote = typeof quotes.$inferSelect
export type Message = typeof messages.$inferSelect
