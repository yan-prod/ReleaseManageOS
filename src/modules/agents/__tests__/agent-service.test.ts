import { describe, it, expect, vi, beforeEach } from "vitest"

// Mock dependencies before imports
vi.mock("@/lib/db", () => ({
  prisma: {
    agentRegistration: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    apiKey: {
      findMany: vi.fn(),
    },
    agentUsageStats: {
      findMany: vi.fn(),
    },
  },
}))

vi.mock("@/modules/auth/services/api-key-service", () => ({
  generateApiKey: vi.fn(),
  revokeApiKey: vi.fn(),
}))

// Note: crypto.randomUUID is a native function; we use expect.stringMatching
// to validate the webhookSecret format instead of mocking it.

import { prisma } from "@/lib/db"
import { generateApiKey, revokeApiKey } from "@/modules/auth/services/api-key-service"
import {
  registerAgent,
  getAgent,
  listAgents,
  updateAgent,
  deactivateAgent,
  getAgentStats,
  getAgentByUserId,
} from "../services/agent-service"

const mockPrisma = vi.mocked(prisma)
const mockGenerateApiKey = vi.mocked(generateApiKey)
const mockRevokeApiKey = vi.mocked(revokeApiKey)

const mockAgent = {
  id: "agent-1",
  name: "Test Agent",
  description: "A test agent",
  type: "claude",
  userId: "user-1",
  webhookUrl: "https://example.com/webhook",
  webhookSecret: "whsec_some-uuid",
  permissions: ["release:read"],
  rateLimit: 100,
  isActive: true,
  createdAt: new Date("2025-01-01"),
  updatedAt: new Date("2025-01-01"),
}

describe("agent-service", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("registerAgent", () => {
    it("creates agent registration and returns API key", async () => {
      mockPrisma.agentRegistration.create.mockResolvedValue(mockAgent)
      mockGenerateApiKey.mockResolvedValue({
        id: "key-1",
        key: "rmo_testapikey123",
      } as any)

      const result = await registerAgent("user-1", {
        name: "Test Agent",
        description: "A test agent",
        type: "claude",
        webhookUrl: "https://example.com/webhook",
        permissions: ["release:read"],
      })

      expect(mockPrisma.agentRegistration.create).toHaveBeenCalledWith({
        data: {
          name: "Test Agent",
          description: "A test agent",
          type: "claude",
          userId: "user-1",
          webhookUrl: "https://example.com/webhook",
          webhookSecret: expect.stringMatching(/^whsec_/),
          permissions: ["release:read"],
        },
      })

      expect(mockGenerateApiKey).toHaveBeenCalledWith(
        "user-1",
        "agent-agent-1",
        ["agent:access"]
      )

      expect(result.agent.id).toBe("agent-1")
      expect(result.agent.name).toBe("Test Agent")
      expect(result.apiKey.key).toBe("rmo_testapikey123")
    })

    it("sets webhookSecret to null when no webhookUrl is provided", async () => {
      const agentWithoutWebhook = { ...mockAgent, webhookUrl: null, webhookSecret: null }
      mockPrisma.agentRegistration.create.mockResolvedValue(agentWithoutWebhook)
      mockGenerateApiKey.mockResolvedValue({ id: "key-1", key: "rmo_key" } as any)

      await registerAgent("user-1", {
        name: "Agent No Webhook",
        type: "custom",
      })

      expect(mockPrisma.agentRegistration.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          webhookUrl: null,
          webhookSecret: null,
        }),
      })
    })

    it("defaults permissions to empty array when not provided", async () => {
      mockPrisma.agentRegistration.create.mockResolvedValue(mockAgent)
      mockGenerateApiKey.mockResolvedValue({ id: "key-1", key: "rmo_key" } as any)

      await registerAgent("user-1", { name: "Agent", type: "claude" })

      expect(mockPrisma.agentRegistration.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          permissions: [],
        }),
      })
    })
  })

  describe("getAgent", () => {
    it("returns agent by ID", async () => {
      mockPrisma.agentRegistration.findUnique.mockResolvedValue(mockAgent)

      const result = await getAgent("agent-1")

      expect(mockPrisma.agentRegistration.findUnique).toHaveBeenCalledWith({
        where: { id: "agent-1" },
      })
      expect(result).not.toBeNull()
      expect(result!.id).toBe("agent-1")
      expect(result!.name).toBe("Test Agent")
    })

    it("returns null when agent not found", async () => {
      mockPrisma.agentRegistration.findUnique.mockResolvedValue(null)

      const result = await getAgent("nonexistent")

      expect(result).toBeNull()
    })
  })

  describe("listAgents", () => {
    it("returns all agents when no userId provided", async () => {
      mockPrisma.agentRegistration.findMany.mockResolvedValue([mockAgent])

      const result = await listAgents()

      expect(mockPrisma.agentRegistration.findMany).toHaveBeenCalledWith({
        where: undefined,
        orderBy: { createdAt: "desc" },
      })
      expect(result).toHaveLength(1)
      expect(result[0].id).toBe("agent-1")
    })

    it("filters by userId when provided", async () => {
      mockPrisma.agentRegistration.findMany.mockResolvedValue([mockAgent])

      const result = await listAgents("user-1")

      expect(mockPrisma.agentRegistration.findMany).toHaveBeenCalledWith({
        where: { userId: "user-1" },
        orderBy: { createdAt: "desc" },
      })
      expect(result).toHaveLength(1)
    })

    it("returns empty array when no agents found", async () => {
      mockPrisma.agentRegistration.findMany.mockResolvedValue([])

      const result = await listAgents("user-no-agents")

      expect(result).toEqual([])
    })
  })

  describe("updateAgent", () => {
    it("updates agent fields", async () => {
      const updatedAgent = { ...mockAgent, name: "Updated Agent" }
      mockPrisma.agentRegistration.update.mockResolvedValue(updatedAgent)

      const result = await updateAgent("agent-1", { name: "Updated Agent" })

      expect(mockPrisma.agentRegistration.update).toHaveBeenCalledWith({
        where: { id: "agent-1" },
        data: { name: "Updated Agent" },
      })
      expect(result.name).toBe("Updated Agent")
    })

    it("updates multiple fields at once", async () => {
      const updatedAgent = {
        ...mockAgent,
        name: "New Name",
        description: "New description",
        type: "codex",
      }
      mockPrisma.agentRegistration.update.mockResolvedValue(updatedAgent)

      const result = await updateAgent("agent-1", {
        name: "New Name",
        description: "New description",
        type: "codex",
      })

      expect(mockPrisma.agentRegistration.update).toHaveBeenCalledWith({
        where: { id: "agent-1" },
        data: {
          name: "New Name",
          description: "New description",
          type: "codex",
        },
      })
      expect(result.name).toBe("New Name")
      expect(result.type).toBe("codex")
    })

    it("does not include undefined fields in update data", async () => {
      mockPrisma.agentRegistration.update.mockResolvedValue(mockAgent)

      await updateAgent("agent-1", { name: "Only Name" })

      const callData = mockPrisma.agentRegistration.update.mock.calls[0][0].data
      expect(callData).toEqual({ name: "Only Name" })
      expect(callData).not.toHaveProperty("description")
      expect(callData).not.toHaveProperty("type")
    })
  })

  describe("deactivateAgent", () => {
    it("sets isActive to false and revokes API keys", async () => {
      mockPrisma.agentRegistration.findUnique.mockResolvedValue(mockAgent)
      mockPrisma.apiKey.findMany.mockResolvedValue([
        { id: "key-1", userId: "user-1", name: "agent-agent-1" } as any,
      ])
      mockPrisma.agentRegistration.update.mockResolvedValue({
        ...mockAgent,
        isActive: false,
      })

      await deactivateAgent("agent-1")

      expect(mockRevokeApiKey).toHaveBeenCalledWith("key-1", "user-1")
      expect(mockPrisma.agentRegistration.update).toHaveBeenCalledWith({
        where: { id: "agent-1" },
        data: { isActive: false },
      })
    })

    it("throws error when agent not found", async () => {
      mockPrisma.agentRegistration.findUnique.mockResolvedValue(null)

      await expect(deactivateAgent("nonexistent")).rejects.toThrow(
        "Agent not found"
      )
    })

    it("handles agent with no API keys gracefully", async () => {
      mockPrisma.agentRegistration.findUnique.mockResolvedValue(mockAgent)
      mockPrisma.apiKey.findMany.mockResolvedValue([])
      mockPrisma.agentRegistration.update.mockResolvedValue({
        ...mockAgent,
        isActive: false,
      })

      await deactivateAgent("agent-1")

      expect(mockRevokeApiKey).not.toHaveBeenCalled()
      expect(mockPrisma.agentRegistration.update).toHaveBeenCalledWith({
        where: { id: "agent-1" },
        data: { isActive: false },
      })
    })
  })

  describe("getAgentStats", () => {
    it("returns usage statistics for the given period", async () => {
      const statsData = [
        {
          agentId: "agent-1",
          date: new Date("2025-01-15"),
          requestCount: 50,
          successCount: 45,
          errorCount: 5,
        },
        {
          agentId: "agent-1",
          date: new Date("2025-01-16"),
          requestCount: 30,
          successCount: 28,
          errorCount: 2,
        },
      ]
      mockPrisma.agentUsageStats.findMany.mockResolvedValue(statsData as any)

      const result = await getAgentStats("agent-1", 7)

      expect(mockPrisma.agentUsageStats.findMany).toHaveBeenCalledWith({
        where: {
          agentId: "agent-1",
          date: { gte: expect.any(Date) },
        },
        orderBy: { date: "asc" },
      })
      expect(result.agentId).toBe("agent-1")
      expect(result.totalRequests).toBe(80)
      expect(result.totalSuccess).toBe(73)
      expect(result.totalErrors).toBe(7)
      expect(result.period.days).toBe(7)
      expect(result.daily).toHaveLength(2)
    })

    it("defaults to 30 days when no period specified", async () => {
      mockPrisma.agentUsageStats.findMany.mockResolvedValue([])

      await getAgentStats("agent-1")

      const callArgs = mockPrisma.agentUsageStats.findMany.mock.calls[0][0]
      const sinceDate = callArgs.where.date.gte as Date
      const now = new Date()
      const daysDiff = Math.round(
        (now.getTime() - sinceDate.getTime()) / (1000 * 60 * 60 * 24)
      )
      expect(daysDiff).toBe(30)
    })

    it("returns zero totals when no stats exist", async () => {
      mockPrisma.agentUsageStats.findMany.mockResolvedValue([])

      const result = await getAgentStats("agent-1")

      expect(result.totalRequests).toBe(0)
      expect(result.totalSuccess).toBe(0)
      expect(result.totalErrors).toBe(0)
      expect(result.daily).toEqual([])
    })
  })

  describe("getAgentByUserId", () => {
    it("returns the active agent for a user", async () => {
      mockPrisma.agentRegistration.findFirst.mockResolvedValue(mockAgent)

      const result = await getAgentByUserId("user-1")

      expect(mockPrisma.agentRegistration.findFirst).toHaveBeenCalledWith({
        where: { userId: "user-1", isActive: true },
      })
      expect(result).not.toBeNull()
      expect(result!.id).toBe("agent-1")
    })

    it("returns null when no active agent found", async () => {
      mockPrisma.agentRegistration.findFirst.mockResolvedValue(null)

      const result = await getAgentByUserId("user-no-agent")

      expect(result).toBeNull()
    })
  })
})
