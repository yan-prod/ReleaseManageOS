import { describe, it, expect, vi, beforeEach } from "vitest"

vi.mock("@/lib/db", () => ({
  prisma: {
    agentRegistration: {
      findUnique: vi.fn(),
    },
  },
}))

import { prisma } from "@/lib/db"
import { sendWebhook } from "../services/webhook-service"

const mockPrisma = vi.mocked(prisma)

const mockAgent = {
  id: "agent-1",
  name: "Test Agent",
  description: "Test",
  type: "claude",
  userId: "user-1",
  webhookUrl: "https://example.com/webhook",
  webhookSecret: "whsec_secret123",
  permissions: [],
  rateLimit: 100,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
}

describe("webhook-service", () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    vi.clearAllMocks()
    global.fetch = vi.fn()
  })

  afterEach(() => {
    global.fetch = originalFetch
  })

  describe("sendWebhook", () => {
    it("sends POST request to webhook URL", async () => {
      mockPrisma.agentRegistration.findUnique.mockResolvedValue(mockAgent as any)
      vi.mocked(global.fetch).mockResolvedValue(
        new Response(null, { status: 200 })
      )

      const result = await sendWebhook("agent-1", "release.created", {
        releaseId: "rel-1",
      })

      expect(global.fetch).toHaveBeenCalledWith(
        "https://example.com/webhook",
        expect.objectContaining({
          method: "POST",
          body: expect.any(String),
          headers: expect.objectContaining({
            "Content-Type": "application/json",
            "X-Webhook-Event": "release.created",
          }),
        })
      )
      expect(result.success).toBe(true)
      expect(result.statusCode).toBe(200)
    })

    it("includes HMAC signature header when webhookSecret exists", async () => {
      mockPrisma.agentRegistration.findUnique.mockResolvedValue(mockAgent as any)
      vi.mocked(global.fetch).mockResolvedValue(
        new Response(null, { status: 200 })
      )

      await sendWebhook("agent-1", "release.created", { data: "test" })

      const fetchCall = vi.mocked(global.fetch).mock.calls[0]
      const headers = fetchCall[1]?.headers as Record<string, string>
      expect(headers["X-Webhook-Signature"]).toMatch(/^sha256=[a-f0-9]+$/)
    })

    it("retries on failure up to MAX_RETRIES", async () => {
      mockPrisma.agentRegistration.findUnique.mockResolvedValue(mockAgent as any)
      vi.mocked(global.fetch)
        .mockResolvedValueOnce(new Response(null, { status: 500, statusText: "Internal Server Error" }))
        .mockResolvedValueOnce(new Response(null, { status: 500, statusText: "Internal Server Error" }))
        .mockResolvedValueOnce(new Response(null, { status: 500, statusText: "Internal Server Error" }))

      const result = await sendWebhook("agent-1", "release.created", {})

      expect(global.fetch).toHaveBeenCalledTimes(3)
      expect(result.success).toBe(false)
      expect(result.statusCode).toBe(500)
      expect(result.error).toContain("500")
    })

    it("succeeds on retry after initial failure", async () => {
      mockPrisma.agentRegistration.findUnique.mockResolvedValue(mockAgent as any)
      vi.mocked(global.fetch)
        .mockResolvedValueOnce(new Response(null, { status: 502, statusText: "Bad Gateway" }))
        .mockResolvedValueOnce(new Response(null, { status: 200 }))

      const result = await sendWebhook("agent-1", "release.created", {})

      expect(global.fetch).toHaveBeenCalledTimes(2)
      expect(result.success).toBe(true)
      expect(result.statusCode).toBe(200)
    })

    it("handles missing webhook URL gracefully", async () => {
      const agentNoWebhook = { ...mockAgent, webhookUrl: null }
      mockPrisma.agentRegistration.findUnique.mockResolvedValue(agentNoWebhook as any)

      const result = await sendWebhook("agent-1", "release.created", {})

      expect(global.fetch).not.toHaveBeenCalled()
      expect(result.success).toBe(false)
      expect(result.error).toBe("Agent has no webhook URL configured")
    })

    it("handles agent not found gracefully", async () => {
      mockPrisma.agentRegistration.findUnique.mockResolvedValue(null)

      const result = await sendWebhook("nonexistent", "release.created", {})

      expect(global.fetch).not.toHaveBeenCalled()
      expect(result.success).toBe(false)
      expect(result.error).toBe("Agent has no webhook URL configured")
    })

    it("handles missing webhook secret by omitting signature header", async () => {
      const agentNoSecret = { ...mockAgent, webhookSecret: null }
      mockPrisma.agentRegistration.findUnique.mockResolvedValue(agentNoSecret as any)
      vi.mocked(global.fetch).mockResolvedValue(
        new Response(null, { status: 200 })
      )

      await sendWebhook("agent-1", "release.created", {})

      const fetchCall = vi.mocked(global.fetch).mock.calls[0]
      const headers = fetchCall[1]?.headers as Record<string, string>
      expect(headers["X-Webhook-Signature"]).toBeUndefined()
    })

    it("handles network errors during fetch", async () => {
      mockPrisma.agentRegistration.findUnique.mockResolvedValue(mockAgent as any)
      vi.mocked(global.fetch).mockRejectedValue(new Error("Network error"))

      const result = await sendWebhook("agent-1", "release.created", {})

      expect(global.fetch).toHaveBeenCalledTimes(3)
      expect(result.success).toBe(false)
      expect(result.error).toBe("Network error")
    })

    it("includes delivery ID and event headers", async () => {
      mockPrisma.agentRegistration.findUnique.mockResolvedValue(mockAgent as any)
      vi.mocked(global.fetch).mockResolvedValue(
        new Response(null, { status: 200 })
      )

      await sendWebhook("agent-1", "deploy.started", { id: 1 })

      const fetchCall = vi.mocked(global.fetch).mock.calls[0]
      const headers = fetchCall[1]?.headers as Record<string, string>
      expect(headers["X-Webhook-Event"]).toBe("deploy.started")
      expect(headers["X-Webhook-Delivery"]).toMatch(/^agent-1-\d+$/)
    })
  })
})
