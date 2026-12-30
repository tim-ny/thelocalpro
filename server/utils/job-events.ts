import { useDb } from '../db'
import { jobEvents } from '../db/schema'

export async function recordJobEvent(input: {
  jobId: number
  actorUserId?: number | null
  type: string
  fromStatus?: string | null
  toStatus?: string | null
  note?: string | null
}) {
  const db = useDb()
  await db.insert(jobEvents).values({
    jobId: input.jobId,
    actorUserId: input.actorUserId ?? null,
    type: input.type,
    fromStatus: input.fromStatus ?? null,
    toStatus: input.toStatus ?? null,
    note: input.note ?? null,
  }).catch(() => null)
}
