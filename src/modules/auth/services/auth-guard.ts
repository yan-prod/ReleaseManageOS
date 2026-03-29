import { auth } from "@/lib/auth"
import type { UserRole } from "@prisma/client"
import { hasPermission, type Permission } from "./permissions"

export class AuthError extends Error {
  constructor(
    message: string,
    public statusCode: number = 401
  ) {
    super(message)
    this.name = "AuthError"
  }
}

export async function requireAuth() {
  const session = await auth()

  if (!session?.user) {
    throw new AuthError("Authentication required", 401)
  }

  return session
}

export async function requireRole(roles: UserRole[]) {
  const session = await requireAuth()

  if (!roles.includes(session.user.role)) {
    throw new AuthError("Insufficient role permissions", 403)
  }

  return session
}

export async function requirePermission(permission: Permission) {
  const session = await requireAuth()

  if (!hasPermission(session.user.role, permission)) {
    throw new AuthError("Insufficient permissions", 403)
  }

  return session
}
