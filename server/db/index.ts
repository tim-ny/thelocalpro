import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import postgres, { type Sql } from 'postgres'
import * as schema from './schema'

export type Database = PostgresJsDatabase<typeof schema>

interface DbHandle {
  client: Sql
  db: Database
}

let handle: DbHandle | null = null

function resolveDatabaseUrl(): string {
  let url = ''

  // `useRuntimeConfig` is provided by Nitro inside server routes,
  // but fall back to raw env for scripts / tooling.
  try {
    const runtimeConfig = useRuntimeConfig()
    url = (runtimeConfig.databaseUrl as string) || ''
  }
  catch {
    // ignore — not running inside Nitro
  }

  url = url || process.env.DATABASE_URL || ''

  if (!url) {
    throw new Error(
      'DATABASE_URL is not set. Copy .env.example to .env and provide a PostgreSQL connection string.',
    )
  }

  return url
}

/**
 * Lazily-created shared PostgreSQL + Drizzle instance.
 * The client pool is reused across requests; connection errors are
 * surfaced to callers (e.g. /api/health/db) instead of crashing boot.
 */
export function useDb(): Database {
  if (!handle) {
    const client = postgres(resolveDatabaseUrl(), {
      max: Number(process.env.DATABASE_POOL_MAX ?? 10),
      idle_timeout: 20,
      connect_timeout: 10,
    })

    handle = { client, db: drizzle(client, { schema }) }
  }

  return handle.db
}

/** Close the shared pool (used in tests / graceful shutdown). */
export async function closeDb(): Promise<void> {
  if (handle) {
    await handle.client.end()
    handle = null
  }
}

export * as schema from './schema'
