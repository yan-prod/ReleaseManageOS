import type { UserRole, UserType } from "@prisma/client"
import type { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: UserRole
      type: UserType
    } & DefaultSession["user"]
  }

  interface User {
    role: UserRole
    type: UserType
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: UserRole
    type: UserType
  }
}
