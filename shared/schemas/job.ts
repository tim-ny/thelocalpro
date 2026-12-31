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
    category: z.string().trim().min(1, 'Choose a category.').max(80),
    specialization: z.string().trim().min(1, 'Choose a specialization.').max(160),
    description: z.string().trim().min(20).max(5000),
    location: z.string().trim().min(1, 'Choose a location.').max(255),
    budgetMin: z.number().int().nonnegative().optional().nullable(),
    budgetMax: z.number().int().nonnegative().optional().nullable(),
    preferredTiming: z.string().trim().max(50).optional().or(z.literal('')),
    requestedBusinessId: z.coerce.number().int().positive().optional(),
    attachments: z.array(jobAttachmentSchema).max(5).optional().default([]),
  })
  .superRefine((value, ctx) => {
    if (value.budgetMin != null && value.budgetMax != null && value.budgetMin > value.budgetMax) {
      ctx.addIssue({ code: 'custom', path: ['budgetMax'], message: 'Maximum budget must be higher.' })
    }
    const totalBytes = (value.attachments ?? []).reduce((sum, file) => sum + file.size, 0)
    if ((value.attachments?.length ?? 0) > 5) {
      ctx.addIssue({ code: 'custom', path: ['attachments'], message: 'You can upload up to 5 attachments.' })
    }
    if (totalBytes > 5 * 1024 * 1024) {
      ctx.addIssue({ code: 'custom', path: ['attachments'], message: 'Total attachment size must be 5 MB or less.' })
    }
  })

export type CreateJobInput = z.infer<typeof createJobSchema>
