import { z } from 'zod'

export const proRegistrationSchema = z.object({
  ownerName: z.string().trim().min(2).max(180),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().min(7).max(30),
  password: z.string().min(8).max(128),
  confirmPassword: z.string().min(1),
  agreeToTerms: z.literal(true, { error: 'Please agree to the Terms and Privacy Policy.' }),
}).refine((v) => v.password === v.confirmPassword, { message: 'Passwords don’t match.', path: ['confirmPassword'] })

export type ProRegistrationInput = z.infer<typeof proRegistrationSchema>

export const proOnboardingSchema = z.object({
  businessName: z.string().trim().min(2).max(180),
  categoryId: z.coerce.number().int().positive(),
  description: z.string().trim().max(2000).optional().or(z.literal('')),
  locationId: z.coerce.number().int().positive(),
  serviceAreaLocationIds: z.array(z.coerce.number().int().positive()).max(15).default([]),
  serviceRadiusKm: z.coerce.number().int().min(1).max(100).default(5),
  serviceIds: z.array(z.coerce.number().int().positive()).min(1, 'Select at least one specialization.').max(10, 'Select up to 10 specializations.'),
  website: z.string().trim().url().max(255).optional().or(z.literal('')),
  ownerName: z.string().trim().min(2).max(180),
  ownerEmail: z.string().trim().email().max(320),
  ownerPhone: z.string().trim().min(7).max(30),
})

export type ProOnboardingInput = z.infer<typeof proOnboardingSchema>
