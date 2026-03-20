import { randomUUID } from "crypto"
import { prisma } from "@/lib/db"

const API_KEY_PREFIX = "rmos_"

export async function generateApiKey(
  userId: string,
  name: string,
  scopes: string[] = []
) {
  const key = `${API_KEY_PREFIX}${randomUUID()}`

  const apiKey = await prisma.apiKey.create({
    data: {
      key,
      name,
      userId,
      scopes,
    },
  })

  // Return the key only on creation; it won't be retrievable again in full
  return {
    id: apiKey.id,
    key,
    name: apiKey.name,
    scopes: apiKey.scopes,
    createdAt: apiKey.createdAt,
    expiresAt: apiKey.expiresAt,
  }
}

export async function revokeApiKey(keyId: string, userId: string) {
  const apiKey = await prisma.apiKey.findFirst({
    where: { id: keyId, userId },
  })

  if (!apiKey) {
    throw new Error("API key not found")
  }

  return prisma.apiKey.update({
    where: { id: keyId },
    data: { revokedAt: new Date() },
  })
}

export async function listApiKeys(userId: string) {
  return prisma.apiKey.findMany({
    where: {
      userId,
      revokedAt: null,
    },
    select: {
      id: true,
      name: true,
      scopes: true,
      lastUsedAt: true,
      expiresAt: true,
      createdAt: true,
      // Never return the full key in list responses
      key: false,
    },
    orderBy: { createdAt: "desc" },
  })
}
