export type { UserRole, UserType } from "@prisma/client"

export interface SessionUser {
  id: string
  name?: string | null
  email?: string | null
  image?: string | null
  role: import("@prisma/client").UserRole
  type: import("@prisma/client").UserType
}

export interface ApiKeyCreateInput {
  name: string
  scopes?: string[]
}

export interface ApiKeyResponse {
  id: string
  key?: string
  name: string
  scopes: string[]
  lastUsedAt: Date | null
  expiresAt: Date | null
  createdAt: Date
}
