import { describe, it, expect, vi, beforeEach } from "vitest"
import type { UserRole } from "@prisma/client"
import { Permission } from "../services/permissions"

const mockAuth = vi.fn()

vi.mock("@/lib/auth", () => ({
  auth: () => mockAuth(),
}))

import { requireAuth, requireRole, requirePermission, AuthError } from "../services/auth-guard"

beforeEach(() => {
  vi.clearAllMocks()
})

function mockSession(role: UserRole) {
  return {
    user: {
      id: "user-1",
      name: "Test User",
      email: "test@example.com",
      role,
    },
  }
}

describe("AuthError", () => {
  it("has name AuthError and default statusCode 401", () => {
    const err = new AuthError("test")
    expect(err.name).toBe("AuthError")
    expect(err.statusCode).toBe(401)
    expect(err.message).toBe("test")
  })

  it("accepts a custom statusCode", () => {
    const err = new AuthError("forbidden", 403)
    expect(err.statusCode).toBe(403)
  })
})

describe("requireAuth", () => {
  it("throws AuthError with 401 when there is no session", async () => {
    mockAuth.mockResolvedValue(null)

    await expect(requireAuth()).rejects.toThrow(AuthError)
    await expect(requireAuth()).rejects.toThrow("Authentication required")
  })

  it("throws AuthError when session exists but user is undefined", async () => {
    mockAuth.mockResolvedValue({ user: undefined })

    await expect(requireAuth()).rejects.toThrow("Authentication required")
  })

  it("throws AuthError when session exists but user is null", async () => {
    mockAuth.mockResolvedValue({ user: null })

    await expect(requireAuth()).rejects.toThrow("Authentication required")
  })

  it("returns the session when authenticated", async () => {
    const session = mockSession("DEVELOPER")
    mockAuth.mockResolvedValue(session)

    const result = await requireAuth()

    expect(result).toEqual(session)
  })
})

describe("requireRole", () => {
  it("throws AuthError with 403 when user does not have the required role", async () => {
    mockAuth.mockResolvedValue(mockSession("VIEWER"))

    try {
      await requireRole(["ADMIN", "RELEASE_MANAGER"])
      expect.fail("Should have thrown")
    } catch (err) {
      expect(err).toBeInstanceOf(AuthError)
      expect((err as AuthError).statusCode).toBe(403)
      expect((err as AuthError).message).toBe("Insufficient role permissions")
    }
  })

  it("returns session when user has one of the required roles", async () => {
    const session = mockSession("ADMIN")
    mockAuth.mockResolvedValue(session)

    const result = await requireRole(["ADMIN", "RELEASE_MANAGER"])

    expect(result).toEqual(session)
  })

  it("throws when unauthenticated (no session)", async () => {
    mockAuth.mockResolvedValue(null)

    await expect(requireRole(["ADMIN"])).rejects.toThrow("Authentication required")
  })

  it("matches exact role from the list", async () => {
    const session = mockSession("RELEASE_MANAGER")
    mockAuth.mockResolvedValue(session)

    const result = await requireRole(["RELEASE_MANAGER"])

    expect(result).toEqual(session)
  })
})

describe("requirePermission", () => {
  it("throws AuthError with 403 when user lacks the permission", async () => {
    mockAuth.mockResolvedValue(mockSession("VIEWER"))

    try {
      await requirePermission(Permission.CREATE_RELEASE)
      expect.fail("Should have thrown")
    } catch (err) {
      expect(err).toBeInstanceOf(AuthError)
      expect((err as AuthError).statusCode).toBe(403)
      expect((err as AuthError).message).toBe("Insufficient permissions")
    }
  })

  it("returns session when user has the required permission", async () => {
    const session = mockSession("ADMIN")
    mockAuth.mockResolvedValue(session)

    const result = await requirePermission(Permission.MANAGE_USERS)

    expect(result).toEqual(session)
  })

  it("throws when unauthenticated (no session)", async () => {
    mockAuth.mockResolvedValue(null)

    await expect(
      requirePermission(Permission.VIEW_RELEASE)
    ).rejects.toThrow("Authentication required")
  })

  it("passes for DEVELOPER with CREATE_RELEASE", async () => {
    const session = mockSession("DEVELOPER")
    mockAuth.mockResolvedValue(session)

    const result = await requirePermission(Permission.CREATE_RELEASE)

    expect(result).toEqual(session)
  })

  it("fails for DEVELOPER with APPROVE_RELEASE", async () => {
    mockAuth.mockResolvedValue(mockSession("DEVELOPER"))

    await expect(
      requirePermission(Permission.APPROVE_RELEASE)
    ).rejects.toThrow("Insufficient permissions")
  })

  it("passes for AGENT with TRIGGER_DEPLOYMENT", async () => {
    const session = mockSession("AGENT")
    mockAuth.mockResolvedValue(session)

    const result = await requirePermission(Permission.TRIGGER_DEPLOYMENT)

    expect(result).toEqual(session)
  })

  it("fails for AGENT with APPROVE_RELEASE", async () => {
    mockAuth.mockResolvedValue(mockSession("AGENT"))

    await expect(
      requirePermission(Permission.APPROVE_RELEASE)
    ).rejects.toThrow("Insufficient permissions")
  })
})
