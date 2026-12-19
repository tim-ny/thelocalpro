import { useDb } from '../db'
import { notifications } from '../db/schema'

export async function createNotification(input: { userId: number; type: string; title: string; body?: string | null; href?: string | null }) {
  const db = useDb()
  await db.insert(notifications).values({
    userId: input.userId,
    type: input.type,
    title: input.title,
    body: input.body ?? null,
    href: input.href ?? null,
  })
}
