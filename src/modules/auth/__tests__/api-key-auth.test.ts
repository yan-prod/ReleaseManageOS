import { describe, it, expect, vi, beforeEach } from "vitest"

const mockPrisma = vi.hoisted(() => ({
  apiKey: {
    findUnique: vi.fn(),
    update: vi.fn(),
  },
}))

vi.mock("@/lib/db", () => ({
  prisma: mockPrisma,
}))

import { validateApiKey } from "../services/api-key-auth"

beforeEach(() => {
  vi.clearAllMocks()
})

describe("validateApiKey", () => {
  const mockUser = {
    id: "user-1",
    name: "Test User",
    email: "test@example.com",
    role: "DEVELOPER",
  }

  it("returns the user for a valid, non-revoked, non-expired key", async () => {
    mockPrisma.apiKey.findUnique.mockResolvedValue({
      id: "key-1",
      key: "rmos_valid-key",
      revokedAt: null,
      expiresAt: null,
      user: mockUser,
    })
    mockPrisma.apiKey.update.mockResolvedValue({})

    const result = await validateApiKey("rmos_valid-key")

    expect(result).toEqual(mockUser)
  })

  it("returns null for a non-existent key", async () => {
    mockPrisma.apiKey.findUnique.mockResolvedValue(null)

    const result = await validateApiKey("rmos_nonexistent")

    expect(result).toBeNull()
  })

  it("returns null for a revoked key", async () => {
    mockPrisma.apiKey.findUnique.mockResolvedValue({
      id: "key-1",
      key: "rmos_revoked",
      revokedAt: new Date("2026-01-01"),
      expiresAt: null,
      user: mockUser,
    })

    const result = await validateApiKey("rmos_revoked")

    expect(result).toBeNull()
    expect(mockPrisma.apiKey.update).not.toHaveBeenCalled()
  })

  it("returns null for an expired key", async () => {
    mockPrisma.apiKey.findUnique.mockResolvedValue({
      id: "key-1",
      key: "rmos_expired",
      revokedAt: null,
      expiresAt: new Date("2020-01-01"), // in the past
      user: mockUser,
    })

    const result = await validateApiKey("rmos_expired")

    expect(result).toBeNull()
    expect(mockPrisma.apiKey.update).not.toHaveBeenCalled()
  })

  it("updates lastUsedAt on successful validation", async () => {
    mockPrisma.apiKey.findUnique.mockResolvedValue({
      id: "key-1",
      key: "rmos_valid",
      revokedAt: null,
      expiresAt: null,
      user: mockUser,
    })
    mockPrisma.apiKey.update.mockResolvedValue({})

    await validateApiKey("rmos_valid")

    expect(mockPrisma.apiKey.update).toHaveBeenCalledWith({
      where: { id: "key-1" },
      data: { lastUsedAt: expect.any(Date) },
    })
  })

  it("does not update lastUsedAt when key is not found", async () => {
    mockPrisma.apiKey.findUnique.mockResolvedValue(null)

    await validateApiKey("rmos_missing")

    expect(mockPrisma.apiKey.update).not.toHaveBeenCalled()
  })

  it("queries by exact key value with user included", async () => {
    mockPrisma.apiKey.findUnique.mockResolvedValue(null)

    await validateApiKey("rmos_test-key")

    expect(mockPrisma.apiKey.findUnique).toHaveBeenCalledWith({
      where: { key: "rmos_test-key" },
      include: { user: true },
    })
  })

  it("allows a key with a future expiresAt", async () => {
    const futureDate = new Date()
    futureDate.setFullYear(futureDate.getFullYear() + 1)

    mockPrisma.apiKey.findUnique.mockResolvedValue({
      id: "key-1",
      key: "rmos_future",
      revokedAt: null,
      expiresAt: futureDate,
      user: mockUser,
    })
    mockPrisma.apiKey.update.mockResolvedValue({})

    const result = await validateApiKey("rmos_future")

    expect(result).toEqual(mockUser)
  })
})
