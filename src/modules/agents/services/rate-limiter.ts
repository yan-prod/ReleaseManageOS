import { getRedis } from "@/lib/redis"
import type { RateLimitInfo } from "../types"

const WINDOW_SIZE_SECONDS = 60

export async function checkRateLimit(
  agentId: string,
  limit: number
): Promise<RateLimitInfo> {
  const redis = await getRedis()
  const now = Math.floor(Date.now() / 1000)
  const windowKey = Math.floor(now / WINDOW_SIZE_SECONDS)
  const key = `ratelimit:agent:${agentId}:${windowKey}`
  const reset = (windowKey + 1) * WINDOW_SIZE_SECONDS

  const results = await redis
    .multi()
    .incr(key)
    .expire(key, WINDOW_SIZE_SECONDS * 2)
    .exec()

  // results is an array of replies from MULTI/EXEC
  // After INCR, the first value is the current count
  const currentCount = Number(results?.[0] ?? 1)
  const remaining = Math.max(0, limit - currentCount)

  return {
    limit,
    remaining,
    reset,
  }
}
