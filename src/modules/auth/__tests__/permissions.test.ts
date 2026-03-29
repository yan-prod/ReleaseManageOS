import { describe, it, expect } from "vitest"
import type { UserRole } from "@prisma/client"
import {
  Permission,
  ROLE_PERMISSIONS,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  canApprove,
} from "../services/permissions"

const ALL_PERMISSIONS = Object.values(Permission)

describe("Permission enum", () => {
  it("contains all expected permissions", () => {
    expect(ALL_PERMISSIONS).toEqual(
      expect.arrayContaining([
        "CREATE_RELEASE",
        "UPDATE_RELEASE",
        "DELETE_RELEASE",
        "VIEW_RELEASE",
        "APPROVE_RELEASE",
        "MANAGE_TEAMS",
        "MANAGE_USERS",
        "MANAGE_AGENTS",
        "VIEW_AUDIT_LOG",
        "MANAGE_ENVIRONMENTS",
        "TRIGGER_DEPLOYMENT",
        "MANAGE_SETTINGS",
      ])
    )
    expect(ALL_PERMISSIONS).toHaveLength(12)
  })
})

describe("ROLE_PERMISSIONS", () => {
  describe("ADMIN role", () => {
    it("has all permissions", () => {
      expect(ROLE_PERMISSIONS.ADMIN).toEqual(
        expect.arrayContaining(ALL_PERMISSIONS)
      )
      expect(ROLE_PERMISSIONS.ADMIN).toHaveLength(ALL_PERMISSIONS.length)
    })
  })

  describe("RELEASE_MANAGER role", () => {
    it("has all permissions except MANAGE_USERS and MANAGE_SETTINGS", () => {
      const expected = ALL_PERMISSIONS.filter(
        (p) => p !== Permission.MANAGE_USERS && p !== Permission.MANAGE_SETTINGS
      )
      expect(ROLE_PERMISSIONS.RELEASE_MANAGER).toEqual(expected)
    })

    it("does not have MANAGE_USERS", () => {
      expect(ROLE_PERMISSIONS.RELEASE_MANAGER).not.toContain(
        Permission.MANAGE_USERS
      )
    })

    it("does not have MANAGE_SETTINGS", () => {
      expect(ROLE_PERMISSIONS.RELEASE_MANAGER).not.toContain(
        Permission.MANAGE_SETTINGS
      )
    })

    it("has APPROVE_RELEASE", () => {
      expect(ROLE_PERMISSIONS.RELEASE_MANAGER).toContain(
        Permission.APPROVE_RELEASE
      )
    })
  })

  describe("ENGINEERING_LEAD role", () => {
    it("has the correct permissions", () => {
      expect(ROLE_PERMISSIONS.ENGINEERING_LEAD).toEqual([
        Permission.CREATE_RELEASE,
        Permission.UPDATE_RELEASE,
        Permission.VIEW_RELEASE,
        Permission.VIEW_AUDIT_LOG,
        Permission.MANAGE_ENVIRONMENTS,
      ])
    })

    it("does not have APPROVE_RELEASE", () => {
      expect(ROLE_PERMISSIONS.ENGINEERING_LEAD).not.toContain(
        Permission.APPROVE_RELEASE
      )
    })
  })

  describe("PRODUCT_MANAGER role", () => {
    it("has the correct permissions", () => {
      expect(ROLE_PERMISSIONS.PRODUCT_MANAGER).toEqual([
        Permission.VIEW_RELEASE,
        Permission.APPROVE_RELEASE,
        Permission.VIEW_AUDIT_LOG,
      ])
    })
  })

  describe("DEVELOPER role", () => {
    it("has the correct permissions", () => {
      expect(ROLE_PERMISSIONS.DEVELOPER).toEqual([
        Permission.CREATE_RELEASE,
        Permission.UPDATE_RELEASE,
        Permission.VIEW_RELEASE,
      ])
    })

    it("cannot approve releases", () => {
      expect(ROLE_PERMISSIONS.DEVELOPER).not.toContain(
        Permission.APPROVE_RELEASE
      )
    })
  })

  describe("VIEWER role", () => {
    it("has only VIEW_RELEASE and VIEW_AUDIT_LOG", () => {
      expect(ROLE_PERMISSIONS.VIEWER).toEqual([
        Permission.VIEW_RELEASE,
        Permission.VIEW_AUDIT_LOG,
      ])
    })

    it("has minimal permissions (exactly 2)", () => {
      expect(ROLE_PERMISSIONS.VIEWER).toHaveLength(2)
    })

    it("cannot create, update, or delete releases", () => {
      expect(ROLE_PERMISSIONS.VIEWER).not.toContain(Permission.CREATE_RELEASE)
      expect(ROLE_PERMISSIONS.VIEWER).not.toContain(Permission.UPDATE_RELEASE)
      expect(ROLE_PERMISSIONS.VIEWER).not.toContain(Permission.DELETE_RELEASE)
    })
  })

  describe("AGENT role", () => {
    it("has the correct permissions", () => {
      expect(ROLE_PERMISSIONS.AGENT).toEqual([
        Permission.CREATE_RELEASE,
        Permission.UPDATE_RELEASE,
        Permission.VIEW_RELEASE,
        Permission.VIEW_AUDIT_LOG,
        Permission.TRIGGER_DEPLOYMENT,
      ])
    })

    it("does not have APPROVE_RELEASE", () => {
      expect(ROLE_PERMISSIONS.AGENT).not.toContain(Permission.APPROVE_RELEASE)
    })

    it("does not have MANAGE_USERS or MANAGE_SETTINGS", () => {
      expect(ROLE_PERMISSIONS.AGENT).not.toContain(Permission.MANAGE_USERS)
      expect(ROLE_PERMISSIONS.AGENT).not.toContain(Permission.MANAGE_SETTINGS)
    })
  })
})

describe("hasPermission", () => {
  it("returns true when role has the permission", () => {
    expect(hasPermission("ADMIN", Permission.MANAGE_USERS)).toBe(true)
    expect(hasPermission("DEVELOPER", Permission.CREATE_RELEASE)).toBe(true)
    expect(hasPermission("VIEWER", Permission.VIEW_RELEASE)).toBe(true)
  })

  it("returns false when role does not have the permission", () => {
    expect(hasPermission("VIEWER", Permission.CREATE_RELEASE)).toBe(false)
    expect(hasPermission("DEVELOPER", Permission.APPROVE_RELEASE)).toBe(false)
    expect(hasPermission("AGENT", Permission.MANAGE_USERS)).toBe(false)
  })

  it("returns true for ADMIN on every permission", () => {
    for (const perm of ALL_PERMISSIONS) {
      expect(hasPermission("ADMIN", perm)).toBe(true)
    }
  })
})

describe("hasAnyPermission", () => {
  it("returns true when role has at least one of the permissions", () => {
    expect(
      hasAnyPermission("VIEWER", [
        Permission.VIEW_RELEASE,
        Permission.DELETE_RELEASE,
      ])
    ).toBe(true)
  })

  it("returns false when role has none of the permissions", () => {
    expect(
      hasAnyPermission("VIEWER", [
        Permission.CREATE_RELEASE,
        Permission.DELETE_RELEASE,
        Permission.MANAGE_USERS,
      ])
    ).toBe(false)
  })

  it("returns true when all permissions match", () => {
    expect(
      hasAnyPermission("DEVELOPER", [
        Permission.CREATE_RELEASE,
        Permission.UPDATE_RELEASE,
      ])
    ).toBe(true)
  })

  it("returns false for empty permissions array", () => {
    expect(hasAnyPermission("ADMIN", [])).toBe(false)
  })
})

describe("hasAllPermissions", () => {
  it("returns true when role has all requested permissions", () => {
    expect(
      hasAllPermissions("DEVELOPER", [
        Permission.CREATE_RELEASE,
        Permission.UPDATE_RELEASE,
        Permission.VIEW_RELEASE,
      ])
    ).toBe(true)
  })

  it("returns false when role is missing at least one permission", () => {
    expect(
      hasAllPermissions("DEVELOPER", [
        Permission.CREATE_RELEASE,
        Permission.APPROVE_RELEASE,
      ])
    ).toBe(false)
  })

  it("returns true for empty permissions array", () => {
    expect(hasAllPermissions("VIEWER", [])).toBe(true)
  })

  it("returns true for ADMIN with all permissions", () => {
    expect(hasAllPermissions("ADMIN", ALL_PERMISSIONS)).toBe(true)
  })

  it("returns false for VIEWER with all permissions", () => {
    expect(hasAllPermissions("VIEWER", ALL_PERMISSIONS)).toBe(false)
  })
})

describe("canApprove", () => {
  it("returns false for AGENT role regardless of permissions", () => {
    expect(canApprove("AGENT")).toBe(false)
  })

  it("returns true for ADMIN", () => {
    expect(canApprove("ADMIN")).toBe(true)
  })

  it("returns true for RELEASE_MANAGER", () => {
    expect(canApprove("RELEASE_MANAGER")).toBe(true)
  })

  it("returns true for PRODUCT_MANAGER", () => {
    expect(canApprove("PRODUCT_MANAGER")).toBe(true)
  })

  it("returns false for ENGINEERING_LEAD (no APPROVE_RELEASE permission)", () => {
    expect(canApprove("ENGINEERING_LEAD")).toBe(false)
  })

  it("returns false for DEVELOPER", () => {
    expect(canApprove("DEVELOPER")).toBe(false)
  })

  it("returns false for VIEWER", () => {
    expect(canApprove("VIEWER")).toBe(false)
  })
})
