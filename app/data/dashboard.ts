import type { DashboardJob } from '../../shared/types/dashboard'

/**
 * Sample active jobs shown when a customer account has no live jobs yet.
 * Keeps the dashboard demo-ready without touching real account data.
 */
const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

export const demoActiveJobs: DashboardJob[] = [
  {
    id: -1,
    title: 'Replace leaking kitchen faucet + shutoff valve',
    category: 'plumbing',
    description: 'The kitchen faucet drips constantly and the shutoff valve under the sink seeps when the water is off. I already have the replacement faucet — just need a licensed plumber to install it, swap the valve, and check the supply lines.',
    location: 'Austin, TX 78704',
    budgetMin: 18000,
    budgetMax: 32000,
    preferredTiming: '1-week',
    status: 'active',
    createdAt: daysAgo(2),
    updatedAt: daysAgo(1),
    matchedPros: 5,
  },
  {
    id: -2,
    title: 'Repaint living room + hallway walls and trim',
    category: 'painting',
    description: 'Roughly 480 sq ft of wall plus baseboards and door trim. Walls are currently light beige and we would like a warmer white. Furniture is moved out; we can supply the paint or include it in the quote.',
    location: 'Austin, TX 78745',
    budgetMin: 90000,
    budgetMax: 140000,
    preferredTiming: '1-month',
    status: 'active',
    createdAt: daysAgo(4),
    updatedAt: daysAgo(2),
    matchedPros: 4,
  },
  {
    id: -3,
    title: 'Seasonal HVAC tune-up + filter replacement',
    category: 'hvac',
    description: 'Central air is still cooling, but the unit runs longer than it used to and the filter is overdue. Looking for a technician to do a seasonal tune-up, clean the coils, check refrigerant levels, and replace the filter.',
    location: 'Austin, TX 78704',
    budgetMin: 12000,
    budgetMax: 18000,
    preferredTiming: 'flexible',
    status: 'active',
    createdAt: daysAgo(1),
    updatedAt: daysAgo(0),
    matchedPros: 3,
  },
]
