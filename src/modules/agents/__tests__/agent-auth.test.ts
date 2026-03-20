import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest, NextResponse } from "next/server"

vi.mock("@/modules/auth/services/api-key-auth", () => ({
  validateApiKey: vi.fn(),
}))

vi.mock("@/lib/db", () => ({
  prisma: {
    agentRegistration: {
      findFirst: vi.fn(),
    },
  },
}))

vi.mock("../services/rate-limiter", () => ({
  checkRateLimit: vi.fn(),
}))

vi.mock("@/lib/api-utils", () => ({
  errorResponse: vi.fn((message: string, status: number, code?: string) =>
    NextResponse.json(
      { success: false, error: { message, ...(code && { code }) } },
      { status }
    )
  ),
}))

import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { prisma } from "@/lib/db"
import { checkRateLimit } from "../services/rate-limiter"
import { withAgentAuth } from "../middleware/agent-auth"
import type { AgentRouteHandler } from "../middleware/agent-auth"

const mockValidateApiKey = vi.mocked(validateApiKey)
const mockPrisma = vi.mocked(prisma)
const mockCheckRateLimit = vi.mocked(checkRateLimit)

function createRequest(headers: Record<string, string> = {}): NextRequest {
  const req = new NextRequest("http://localhost:3000/api/v1/agents", {
    method: "GET",
    headers,
  })
  return req
}

const mockAgentReg = {
  id: "agent-1",
  name: "Test Agent",
  description: null,
  type: "claude",
  userId: "user-1",
  webhookUrl: null,
  webhookSecret: null,
  permissions: ["release:read", "release:write"],
  rateLimit: 100,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
}

const mockUser = {
  id: "user-1",
  type: "AGENT",
  email: "agent@test.com",
}

describe("agent-auth middleware", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("withAgentAuth", () => {
    it("returns 401 when no API key provided", async () => {
      const handler: AgentRouteHandler = vi.fn()
      const wrappedHandler = withAgentAuth(handler)

      const request = createRequest()
      const response = await wrappedHandler(request, {
        params: Promise.resolve({}),
      })

      expect(response.status).toBe(401)
      const body = await response.json()
      expect(body.success).toBe(false)
      expect(body.error.message).toContain("Missing API key")
      expect(handler).not.toHaveBeenCalled()
    })

    it("returns 401 when invalid API key", async () => {
      mockValidateApiKey.mockResolvedValue(null)
      const handler: AgentRouteHandler = vi.fn()
      const wrappedHandler = withAgentAuth(handler)

      const request = createRequest({ Authorization: "Bearer invalid_key" })
      const response = await wrappedHandler(request, {
        params: Promise.resolve({}),
      })

      expect(response.status).toBe(401)
      const body = await response.json()
      expect(body.error.message).toContain("Invalid or expired API key")
      expect(handler).not.toHaveBeenCalled()
    })

    it("returns 403 when user is not AGENT type", async () => {
      mockValidateApiKey.mockResolvedValue({
        id: "user-1",
        type: "HUMAN",
      } as any)
      const handler: AgentRouteHandler = vi.fn()
      const wrappedHandler = withAgentAuth(handler)

      const request = createRequest({ Authorization: "Bearer valid_key" })
      const response = await wrappedHandler(request, {
        params: Promise.resolve({}),
      })

      expect(response.status).toBe(403)
      const body = await response.json()
      expect(body.error.code).toBe("NOT_AGENT")
      expect(handler).not.toHaveBeenCalled()
    })

    it("returns 403 when no active agent registration found", async () => {
      mockValidateApiKey.mockResolvedValue(mockUser as any)
      mockPrisma.agentRegistration.findFirst.mockResolvedValue(null)
      const handler: AgentRouteHandler = vi.fn()
      const wrappedHandler = withAgentAuth(handler)

      const request = createRequest({ "X-API-Key": "valid_key" })
      const response = await wrappedHandler(request, {
        params: Promise.resolve({}),
      })

      expect(response.status).toBe(403)
      const body = await response.json()
      expect(body.error.code).toBe("NO_AGENT_REGISTRATION")
    })

    it("returns 429 when rate limited with Retry-After header", async () => {
      mockValidateApiKey.mockResolvedValue(mockUser as any)
      mockPrisma.agentRegistration.findFirst.mockResolvedValue(mockAgentReg as any)
      const futureReset = Math.floor(Date.now() / 1000) + 30
      mockCheckRateLimit.mockResolvedValue({
        limit: 100,
        remaining: 0,
        reset: futureReset,
      })

      const handler: AgentRouteHandler = vi.fn()
      const wrappedHandler = withAgentAuth(handler)

      const request = createRequest({ Authorization: "Bearer valid_key" })
      const response = await wrappedHandler(request, {
        params: Promise.resolve({}),
      })

      expect(response.status).toBe(429)
      expect(response.headers.get("Retry-After")).toBeTruthy()
      expect(Number(response.headers.get("Retry-After"))).toBeGreaterThan(0)
      expect(response.headers.get("X-RateLimit-Limit")).toBe("100")
      expect(response.headers.get("X-RateLimit-Remaining")).toBe("0")
      expect(response.headers.get("X-RateLimit-Reset")).toBe(String(futureReset))
      expect(handler).not.toHaveBeenCalled()
    })

    it("passes AgentContext to handler when auth succeeds", async () => {
      mockValidateApiKey.mockResolvedValue(mockUser as any)
      mockPrisma.agentRegistration.findFirst.mockResolvedValue(mockAgentReg as any)
      mockCheckRateLimit.mockResolvedValue({
        limit: 100,
        remaining: 95,
        reset: Math.floor(Date.now() / 1000) + 60,
      })

      const handler: AgentRouteHandler = vi.fn(async (_req, ctx) => {
        return NextResponse.json({ agentId: ctx.agent.agentId })
      })
      const wrappedHandler = withAgentAuth(handler)

      const request = createRequest({ Authorization: "Bearer valid_key" })
      await wrappedHandler(request, { params: Promise.resolve({}) })

      expect(handler).toHaveBeenCalledWith(
        request,
        expect.objectContaining({
          agent: {
            agentId: "agent-1",
            userId: "user-1",
            permissions: ["release:read", "release:write"],
            rateLimit: 100,
          },
          rateLimit: expect.objectContaining({
            limit: 100,
            remaining: 95,
          }),
        })
      )
    })

    it("rate limit headers are included in successful responses", async () => {
      mockValidateApiKey.mockResolvedValue(mockUser as any)
      mockPrisma.agentRegistration.findFirst.mockResolvedValue(mockAgentReg as any)
      const resetTime = Math.floor(Date.now() / 1000) + 60
      mockCheckRateLimit.mockResolvedValue({
        limit: 100,
        remaining: 95,
        reset: resetTime,
      })

      const handler: AgentRouteHandler = vi.fn(async () => {
        return NextResponse.json({ ok: true })
      })
      const wrappedHandler = withAgentAuth(handler)

      const request = createRequest({ Authorization: "Bearer valid_key" })
      const response = await wrappedHandler(request, {
        params: Promise.resolve({}),
      })

      expect(response.status).toBe(200)
      expect(response.headers.get("X-RateLimit-Limit")).toBe("100")
      expect(response.headers.get("X-RateLimit-Remaining")).toBe("95")
      expect(response.headers.get("X-RateLimit-Reset")).toBe(String(resetTime))
    })

    it("accepts API key from X-API-Key header", async () => {
      mockValidateApiKey.mockResolvedValue(mockUser as any)
      mockPrisma.agentRegistration.findFirst.mockResolvedValue(mockAgentReg as any)
      mockCheckRateLimit.mockResolvedValue({
        limit: 100,
        remaining: 99,
        reset: Math.floor(Date.now() / 1000) + 60,
      })

      const handler: AgentRouteHandler = vi.fn(async () =>
        NextResponse.json({ ok: true })
      )
      const wrappedHandler = withAgentAuth(handler)

      const request = createRequest({ "X-API-Key": "my_api_key" })
      await wrappedHandler(request, { params: Promise.resolve({}) })

      expect(mockValidateApiKey).toHaveBeenCalledWith("my_api_key")
      expect(handler).toHaveBeenCalled()
    })

    it("prefers Authorization Bearer over X-API-Key when both present", async () => {
      mockValidateApiKey.mockResolvedValue(mockUser as any)
      mockPrisma.agentRegistration.findFirst.mockResolvedValue(mockAgentReg as any)
      mockCheckRateLimit.mockResolvedValue({
        limit: 100,
        remaining: 99,
        reset: Math.floor(Date.now() / 1000) + 60,
      })

      const handler: AgentRouteHandler = vi.fn(async () =>
        NextResponse.json({ ok: true })
      )
      const wrappedHandler = withAgentAuth(handler)

      const request = createRequest({
        Authorization: "Bearer bearer_key",
        "X-API-Key": "header_key",
      })
      await wrappedHandler(request, { params: Promise.resolve({}) })

      expect(mockValidateApiKey).toHaveBeenCalledWith("bearer_key")
    })
  })
})
