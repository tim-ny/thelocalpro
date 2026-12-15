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
  industry: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).optional().or(z.literal('')),
  location: z.string().trim().min(2).max(255),
  serviceArea: z.string().trim().max(255).optional().or(z.literal('')),
  specializations: z.array(z.string().trim().min(2).max(60)).min(1).max(12),
  yearsInBusiness: z.coerce.number().int().min(0).max(100).optional(),
  website: z.string().trim().url().max(255).optional().or(z.literal('')),
  ownerName: z.string().trim().min(2).max(180),
  ownerEmail: z.string().trim().email().max(320),
  ownerPhone: z.string().trim().min(7).max(30),
  licenseNumber: z.string().trim().max(120).optional().or(z.literal('')),
  insuranceProvider: z.string().trim().max(180).optional().or(z.literal('')),
})

export type ProOnboardingInput = z.infer<typeof proOnboardingSchema>
