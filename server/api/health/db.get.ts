import { sql } from 'drizzle-orm'
import { useDb } from '../../db'

export default defineEventHandler(async () => {
  const startedAt = Date.now()

  try {
    const db = useDb()
    await db.execute(sql`SELECT 1`)

    return {
      status: 'ok',
      database: 'reachable',
      latencyMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    }
  }
  catch (error) {
    // Full details stay in server logs; clients get a safe message.
    console.error('[health/db] database check failed', error)

    throw createError({
      statusCode: 503,
      statusMessage: 'Database unreachable',
      data: { status: 'error', database: 'unreachable' },
    })
  }
})
