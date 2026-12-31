import { z } from 'zod'

const trimmedName = z.string().trim().min(1).max(100)

export const customerRegistrationSchema = z
  .object({
    firstName: trimmedName,
    lastName: trimmedName,
    email: z.string().trim().toLowerCase().max(320).pipe(z.email()),
    password: z.string().min(8).max(128),
    confirmPassword: z.string().min(1).max(128),
    location: z.string().trim().max(255).optional().or(z.literal('')),
    phone: z.string().trim().min(3).max(50),
    agreeToTerms: z.literal(true),
    receiveUpdates: z.boolean().default(false),
  })
  .superRefine((value, ctx) => {
    if (value.confirmPassword !== value.password) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'Passwords don’t match.',
      })
    }
  })

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(320).pipe(z.email()),
  password: z.string().min(1).max(128),
  remember: z.boolean().default(false),
  accountType: z.enum(['customer', 'business']).default('customer'),
})

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().max(320).pipe(z.email()),
})

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(1).max(512),
    password: z.string().min(8).max(128),
    confirmPassword: z.string().min(1).max(128),
  })
  .superRefine((value, ctx) => {
    if (value.confirmPassword !== value.password) {
      ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Passwords don’t match.' })
    }
  })

export type CustomerRegistrationInput = z.infer<typeof customerRegistrationSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
