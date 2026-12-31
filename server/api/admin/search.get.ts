import { and, eq, ilike, or, sql } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../utils/admin'
import { useDb } from '../../db'
import { customerReviews, jobs, locations, reviews, users, workCategories, workServices } from '../../db/schema'

const schema = z.object({ q: z.string().trim().min(1).max(120) })

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const parsed = schema.safeParse(getQuery(event))
  if (!parsed.success) return { results: [] }
  const q = parsed.data.q
  const like = `%${q}%`
  const db = useDb()

  const [userRows, jobRows, catRows, svcRows, locRows, revRows] = await Promise.all([
    db.select({ id: users.id, name: users.name, email: users.email, role: users.role }).from(users).where(or(ilike(users.name, like), ilike(users.email, like))).limit(5),
    db.select({ id: jobs.id, title: jobs.title, status: jobs.status, location: jobs.location }).from(jobs).where(or(ilike(jobs.title, like), ilike(jobs.location, like), ilike(jobs.category, like))).limit(5),
    db.select({ id: workCategories.id, name: workCategories.name, slug: workCategories.slug }).from(workCategories).where(or(ilike(workCategories.name, like), ilike(workCategories.slug, like))).limit(5),
    db.select({ id: workServices.id, name: workServices.name, slug: workServices.slug }).from(workServices).where(or(ilike(workServices.name, like), ilike(workServices.slug, like))).limit(5),
    db.select({ id: locations.id, name: locations.name, town: locations.town, postcode: locations.postcode }).from(locations).where(or(ilike(locations.name, like), ilike(locations.town, like))).limit(5),
    db.select({ id: reviews.id, comment: reviews.comment, rating: reviews.rating }).from(reviews).where(ilike(reviews.comment, like)).limit(5),
  ])

  const results: Array<{ type:string; label:string; description:string; to:string }> = []
  for (const u of userRows) results.push({ type: u.role === 'business' ? 'Pro' : u.role === 'admin' ? 'Admin' : 'Customer', label: u.name || u.email, description: u.email, to: u.role === 'business' ? '/admin/pros' : u.role === 'admin' ? '/admin/settings' : '/admin/customers' })
  for (const j of jobRows) results.push({ type: 'Job', label: j.title, description: `${j.status}${j.location ? ' · '+j.location : ''}`, to: '/admin/jobs' })
  for (const c of catRows) results.push({ type: 'Category', label: c.name, description: c.slug, to: '/admin/categories' })
  for (const s of svcRows) results.push({ type: 'Specialization', label: s.name, description: s.slug, to: '/admin/categories' })
  for (const l of locRows) results.push({ type: 'Location', label: l.name, description: [l.town, l.postcode].filter(Boolean).join(' · '), to: '/admin/locations' })
  for (const r of revRows) results.push({ type: 'Review', label: `${r.rating}★ review`, description: (r.comment || '').slice(0, 80), to: '/admin/reviews' })

  return { results }
})
