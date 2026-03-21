import { describe, it, expect, vi, beforeEach } from "vitest"

const mockPrisma = vi.hoisted(() => ({
  apiKey: {
    create: vi.fn(),
    findFirst: vi.fn(),
    update: vi.fn(),
    findMany: vi.fn(),
  },
}))

vi.mock("@/lib/db", () => ({
  prisma: mockPrisma,
}))

import { generateApiKey, revokeApiKey, listApiKeys } from "../services/api-key-service"

beforeEach(() => {
  vi.clearAllMocks()
})

describe("generateApiKey", () => {
  it("creates a key with 'rmos_' prefix", async () => {
    mockPrisma.apiKey.create.mockResolvedValue({
      id: "key-1",
      key: "rmos_test-uuid",
      name: "My Key",
      scopes: [],
      createdAt: new Date("2026-01-01"),
      expiresAt: null,
    })

    const result = await generateApiKey("user-1", "My Key")

    expect(result.key).toMatch(/^rmos_/)
  })

  it("stores key in database via prisma.apiKey.create", async () => {
    mockPrisma.apiKey.create.mockResolvedValue({
      id: "key-1",
      key: "rmos_some-uuid",
      name: "Test Key",
      scopes: ["read"],
      createdAt: new Date("2026-01-01"),
      expiresAt: null,
    })

    await generateApiKey("user-1", "Test Key", ["read"])

    expect(mockPrisma.apiKey.create).toHaveBeenCalledOnce()
    const callArg = mockPrisma.apiKey.create.mock.calls[0][0]
    expect(callArg.data.key).toMatch(/^rmos_/)
    expect(callArg.data.name).toBe("Test Key")
    expect(callArg.data.userId).toBe("user-1")
    expect(callArg.data.scopes).toEqual(["read"])
  })

  it("returns id, key, name, scopes, createdAt, and expiresAt", async () => {
    const createdAt = new Date("2026-01-01")
    const expiresAt = new Date("2027-01-01")
    mockPrisma.apiKey.create.mockResolvedValue({
      id: "key-1",
      key: "rmos_uuid-value",
      name: "Full Key",
      scopes: ["deploy"],
      createdAt,
      expiresAt,
    })

    const result = await generateApiKey("user-1", "Full Key", ["deploy"])

    expect(result).toEqual({
      id: "key-1",
      key: expect.stringMatching(/^rmos_/),
      name: "Full Key",
      scopes: ["deploy"],
      createdAt,
      expiresAt,
    })
  })

  it("defaults scopes to empty array when not provided", async () => {
    mockPrisma.apiKey.create.mockResolvedValue({
      id: "key-1",
      key: "rmos_uuid",
      name: "No Scopes",
      scopes: [],
      createdAt: new Date(),
      expiresAt: null,
    })

    await generateApiKey("user-1", "No Scopes")

    expect(mockPrisma.apiKey.create.mock.calls[0][0].data.scopes).toEqual([])
  })
})

describe("revokeApiKey", () => {
  it("sets revokedAt timestamp on the key", async () => {
    mockPrisma.apiKey.findFirst.mockResolvedValue({
      id: "key-1",
      userId: "user-1",
    })
    mockPrisma.apiKey.update.mockResolvedValue({
      id: "key-1",
      revokedAt: new Date(),
    })

    await revokeApiKey("key-1", "user-1")

    expect(mockPrisma.apiKey.update).toHaveBeenCalledWith({
      where: { id: "key-1" },
      data: { revokedAt: expect.any(Date) },
    })
  })

  it("looks up the key with both keyId and userId", async () => {
    mockPrisma.apiKey.findFirst.mockResolvedValue({
      id: "key-1",
      userId: "user-1",
    })
    mockPrisma.apiKey.update.mockResolvedValue({})

    await revokeApiKey("key-1", "user-1")

    expect(mockPrisma.apiKey.findFirst).toHaveBeenCalledWith({
      where: { id: "key-1", userId: "user-1" },
    })
  })

  it("throws an error when the key is not found", async () => {
    mockPrisma.apiKey.findFirst.mockResolvedValue(null)

    await expect(revokeApiKey("nonexistent", "user-1")).rejects.toThrow(
      "API key not found"
    )
    expect(mockPrisma.apiKey.update).not.toHaveBeenCalled()
  })
})

describe("listApiKeys", () => {
  it("returns only non-revoked keys (revokedAt: null filter)", async () => {
    mockPrisma.apiKey.findMany.mockResolvedValue([])

    await listApiKeys("user-1")

    expect(mockPrisma.apiKey.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "user-1", revokedAt: null },
      })
    )
  })

  it("does not include the full key value in the select", async () => {
    mockPrisma.apiKey.findMany.mockResolvedValue([])

    await listApiKeys("user-1")

    const selectArg = mockPrisma.apiKey.findMany.mock.calls[0][0].select
    expect(selectArg.key).toBe(false)
  })

  it("selects id, name, scopes, lastUsedAt, expiresAt, createdAt", async () => {
    mockPrisma.apiKey.findMany.mockResolvedValue([])

    await listApiKeys("user-1")

    const selectArg = mockPrisma.apiKey.findMany.mock.calls[0][0].select
    expect(selectArg.id).toBe(true)
    expect(selectArg.name).toBe(true)
    expect(selectArg.scopes).toBe(true)
    expect(selectArg.lastUsedAt).toBe(true)
    expect(selectArg.expiresAt).toBe(true)
    expect(selectArg.createdAt).toBe(true)
  })

  it("orders results by createdAt descending", async () => {
    mockPrisma.apiKey.findMany.mockResolvedValue([])

    await listApiKeys("user-1")

    expect(mockPrisma.apiKey.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: { createdAt: "desc" },
      })
    )
  })

  it("returns the list from prisma", async () => {
    const keys = [
      {
        id: "key-1",
        name: "Key One",
        scopes: [],
        lastUsedAt: null,
        expiresAt: null,
        createdAt: new Date(),
      },
    ]
    mockPrisma.apiKey.findMany.mockResolvedValue(keys)

    const result = await listApiKeys("user-1")

    expect(result).toEqual(keys)
  })
})
