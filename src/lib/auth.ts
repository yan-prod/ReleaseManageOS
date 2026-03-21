import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import GitHub from "next-auth/providers/github"
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id"
import { prisma } from "@/lib/db"
import type { UserRole, UserType } from "@prisma/client"

// Adapter type assertion required: @auth/prisma-adapter and next-auth bundle
// separate copies of @auth/core, causing incompatible Adapter types.
const adapter = PrismaAdapter(prisma)

export const { handlers, auth, signIn, signOut } = NextAuth({
  // @ts-expect-error Duplicate @auth/core versions cause adapter type mismatch
  adapter,
  session: {
    strategy: "jwt",
  },
  providers: [
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),
    MicrosoftEntraID({
      clientId: process.env.AZURE_AD_CLIENT_ID,
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET,
      issuer: `https://login.microsoftonline.com/${process.env.AZURE_AD_TENANT_ID}/v2.0`,
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // Initial sign-in: fetch role and type from database
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { role: true, type: true },
        })

        if (dbUser) {
          token.role = dbUser.role
          token.type = dbUser.type
        }
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.sub as string
        session.user.role = token.role as UserRole
        session.user.type = token.type as UserType
      }
      return session
    },
  },
  pages: {
    signIn: "/login",
  },
})
