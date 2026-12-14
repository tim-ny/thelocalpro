import { z } from 'zod'

export const jobAttachmentSchema = z.object({
  name: z.string().trim().min(1).max(255),
  url: z.string().trim().min(1).max(2048),
  mimeType: z.string().trim().min(1).max(120),
  size: z.number().int().nonnegative().max(5 * 1024 * 1024),
})

export const createJobSchema = z
  .object({
    title: z.string().trim().min(3).max(180),
    category: z.string().trim().max(80).optional().or(z.literal('')),
    description: z.string().trim().min(20).max(5000),
    location: z.string().trim().min(1).max(255),
    budgetMin: z.number().int().nonnegative().optional().nullable(),
    budgetMax: z.number().int().nonnegative().optional().nullable(),
    preferredTiming: z.string().trim().max(50).optional().or(z.literal('')),
    attachments: z.array(jobAttachmentSchema).max(5).optional().default([]),
  })
  .superRefine((value, ctx) => {
    if (value.budgetMin != null && value.budgetMax != null && value.budgetMin > value.budgetMax) {
      ctx.addIssue({ code: 'custom', path: ['budgetMax'], message: 'Maximum budget must be higher.' })
    }
  })

export type CreateJobInput = z.infer<typeof createJobSchema>
