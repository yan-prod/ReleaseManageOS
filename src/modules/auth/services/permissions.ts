import type { UserRole } from "@prisma/client"

export enum Permission {
  CREATE_RELEASE = "CREATE_RELEASE",
  UPDATE_RELEASE = "UPDATE_RELEASE",
  DELETE_RELEASE = "DELETE_RELEASE",
  VIEW_RELEASE = "VIEW_RELEASE",
  APPROVE_RELEASE = "APPROVE_RELEASE",
  MANAGE_TEAMS = "MANAGE_TEAMS",
  MANAGE_USERS = "MANAGE_USERS",
  MANAGE_AGENTS = "MANAGE_AGENTS",
  VIEW_AUDIT_LOG = "VIEW_AUDIT_LOG",
  MANAGE_ENVIRONMENTS = "MANAGE_ENVIRONMENTS",
  TRIGGER_DEPLOYMENT = "TRIGGER_DEPLOYMENT",
  MANAGE_SETTINGS = "MANAGE_SETTINGS",
}

const ALL_PERMISSIONS = Object.values(Permission)

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  ADMIN: ALL_PERMISSIONS,

  RELEASE_MANAGER: ALL_PERMISSIONS.filter(
    (p) => p !== Permission.MANAGE_USERS && p !== Permission.MANAGE_SETTINGS
  ),

  ENGINEERING_LEAD: [
    Permission.CREATE_RELEASE,
    Permission.UPDATE_RELEASE,
    Permission.VIEW_RELEASE,
    Permission.VIEW_AUDIT_LOG,
    Permission.MANAGE_ENVIRONMENTS,
  ],

  PRODUCT_MANAGER: [
    Permission.VIEW_RELEASE,
    Permission.APPROVE_RELEASE,
    Permission.VIEW_AUDIT_LOG,
  ],

  DEVELOPER: [
    Permission.CREATE_RELEASE,
    Permission.UPDATE_RELEASE,
    Permission.VIEW_RELEASE,
  ],

  VIEWER: [
    Permission.VIEW_RELEASE,
    Permission.VIEW_AUDIT_LOG,
  ],

  AGENT: [
    Permission.CREATE_RELEASE,
    Permission.UPDATE_RELEASE,
    Permission.VIEW_RELEASE,
    Permission.VIEW_AUDIT_LOG,
    Permission.TRIGGER_DEPLOYMENT,
  ],
}

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false
}

export function hasAnyPermission(role: UserRole, permissions: Permission[]): boolean {
  return permissions.some((permission) => hasPermission(role, permission))
}

export function hasAllPermissions(role: UserRole, permissions: Permission[]): boolean {
  return permissions.every((permission) => hasPermission(role, permission))
}

export function canApprove(role: UserRole): boolean {
  if (role === "AGENT") return false
  return hasPermission(role, Permission.APPROVE_RELEASE)
}
