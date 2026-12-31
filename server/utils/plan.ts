export const PLAN_LIMITS = {
  free: { crmNotes: 20, teamMembers: 1 },
  pro: { crmNotes: 500, teamMembers: 5 },
  premium: { crmNotes: 5000, teamMembers: 25 },
} as const

export type PlanName = keyof typeof PLAN_LIMITS

export function limitsForPlan(plan: string | null | undefined) {
  if (plan === 'pro' || plan === 'premium') return PLAN_LIMITS[plan]
  return PLAN_LIMITS.free
}
