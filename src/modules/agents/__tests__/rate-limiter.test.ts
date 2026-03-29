import { describe, it, expect, vi, beforeEach } from "vitest"

const mockExec = vi.fn()
const mockMulti = vi.fn(() => ({
  incr: vi.fn().mockReturnThis(),
  expire: vi.fn().mockReturnThis(),
  exec: mockExec,
}))

vi.mock("@/lib/redis", () => ({
  getRedis: vi.fn(() =>
    Promise.resolve({
      multi: mockMulti,
    })
  ),
}))

import { checkRateLimit } from "../services/rate-limiter"

describe("rate-limiter", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("checkRateLimit", () => {
    it("returns remaining count when under limit", async () => {
      mockExec.mockResolvedValue([5, 1]) // 5 requests so far, expire result

      const result = await checkRateLimit("agent-1", 100)

      expect(result.limit).toBe(100)
      expect(result.remaining).toBe(95)
      expect(result.reset).toBeGreaterThan(0)
    })

    it("returns 0 remaining when limit exceeded", async () => {
      mockExec.mockResolvedValue([101, 1])

      const result = await checkRateLimit("agent-1", 100)

      expect(result.limit).toBe(100)
      expect(result.remaining).toBe(0)
    })

    it("returns 0 remaining when exactly at limit", async () => {
      mockExec.mockResolvedValue([100, 1])

      const result = await checkRateLimit("agent-1", 100)

      expect(result.limit).toBe(100)
      expect(result.remaining).toBe(0)
    })

    it("includes correct limit, remaining, and reset values", async () => {
      mockExec.mockResolvedValue([10, 1])

      const result = await checkRateLimit("agent-1", 50)

      expect(result).toEqual({
        limit: 50,
        remaining: 40,
        reset: expect.any(Number),
      })

      // Reset should be in the future (within the next ~60 seconds)
      const now = Math.floor(Date.now() / 1000)
      expect(result.reset).toBeGreaterThan(now)
      expect(result.reset).toBeLessThanOrEqual(now + 60)
    })

    it("calls redis multi with incr and expire", async () => {
      mockExec.mockResolvedValue([1, 1])

      await checkRateLimit("agent-1", 100)

      expect(mockMulti).toHaveBeenCalled()
    })

    it("handles null exec result gracefully", async () => {
      mockExec.mockResolvedValue(null)

      const result = await checkRateLimit("agent-1", 100)

      // When results is null, currentCount defaults to 1
      expect(result.remaining).toBe(99)
    })

    it("generates correct window key for different agents", async () => {
      mockExec.mockResolvedValue([1, 1])

      const result1 = await checkRateLimit("agent-1", 100)
      const result2 = await checkRateLimit("agent-2", 50)

      // Both should return valid results with their respective limits
      expect(result1.limit).toBe(100)
      expect(result2.limit).toBe(50)
    })
  })
})
