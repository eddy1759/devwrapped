import { neon } from "@neondatabase/serverless"

interface MemoryCacheEntry<T> {
  data: T
  expiresAt: number
}

const MEMORY_TTL_MS = 15 * 60 * 1000
const memoryCache = new Map<string, MemoryCacheEntry<unknown>>()

function getSqlClient() {
  const url = process.env.DATABASE_URL?.trim()
  if (!url) return null
  return neon(url)
}

export function buildCacheKey(username: string, year: number, isAuthenticated: boolean): string {
  const scope = isAuthenticated ? "auth" : "public"
  return `${username.toLowerCase()}:${year}:${scope}`
}

export async function getCachedWrapped<T>(cacheKey: string): Promise<T | null> {
  const mem = memoryCache.get(cacheKey)
  if (mem) {
    if (mem.expiresAt > Date.now()) {
      return mem.data as T
    }
    memoryCache.delete(cacheKey)
  }

  const sql = getSqlClient()
  if (!sql) return null

  try {
    const rows = await sql`
      SELECT data FROM dev_wrapped_cache
      WHERE username = ${cacheKey}
      AND expires_at > NOW()
      LIMIT 1
    `
    if (rows.length > 0 && rows[0]?.data) {
      const data = rows[0].data as T
      memoryCache.set(cacheKey, { data, expiresAt: Date.now() + MEMORY_TTL_MS })
      return data
    }
  } catch (err) {
    console.warn("DB cache read failed, continuing fail-open:", err)
  }

  return null
}

export async function setCachedWrapped<T>(cacheKey: string, data: T): Promise<void> {
  memoryCache.set(cacheKey, { data, expiresAt: Date.now() + MEMORY_TTL_MS })

  const sql = getSqlClient()
  if (!sql) return

  try {
    await sql`
      INSERT INTO dev_wrapped_cache (username, data, expires_at)
      VALUES (${cacheKey}, ${JSON.stringify(data)}, NOW() + interval '1 day')
      ON CONFLICT (username)
      DO UPDATE SET data = EXCLUDED.data, expires_at = EXCLUDED.expires_at
    `
  } catch (err) {
    console.warn("DB cache write failed, continuing fail-open:", err)
  }
}
