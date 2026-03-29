import { prisma } from "@/lib/db"
import { generateApiKey, revokeApiKey } from "@/modules/auth/services/api-key-service"
import { randomUUID } from "crypto"
import type { AgentRegistrationInput, AgentRegistrationResponse } from "../types"

export async function registerAgent(
  userId: string,
  input: AgentRegistrationInput
): Promise<{ agent: AgentRegistrationResponse; apiKey: { id: string; key: string } }> {
  const webhookSecret = `whsec_${randomUUID()}`

  const agent = await prisma.agentRegistration.create({
    data: {
      name: input.name,
      description: input.description ?? null,
      type: input.type,
      userId,
      webhookUrl: input.webhookUrl ?? null,
      webhookSecret: input.webhookUrl ? webhookSecret : null,
      permissions: input.permissions ?? [],
    },
  })

  const apiKey = await generateApiKey(userId, `agent-${agent.id}`, [
    "agent:access",
  ])

  return {
    agent: toAgentResponse(agent),
    apiKey: { id: apiKey.id, key: apiKey.key },
  }
}

export async function getAgent(
  agentId: string
): Promise<AgentRegistrationResponse | null> {
  const agent = await prisma.agentRegistration.findUnique({
    where: { id: agentId },
  })

  if (!agent) return null
  return toAgentResponse(agent)
}

export async function listAgents(
  userId?: string
): Promise<AgentRegistrationResponse[]> {
  const agents = await prisma.agentRegistration.findMany({
    where: userId ? { userId } : undefined,
    orderBy: { createdAt: "desc" },
  })

  return agents.map(toAgentResponse)
}

export async function updateAgent(
  agentId: string,
  data: Partial<AgentRegistrationInput>
): Promise<AgentRegistrationResponse> {
  const agent = await prisma.agentRegistration.update({
    where: { id: agentId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.type !== undefined && { type: data.type }),
      ...(data.webhookUrl !== undefined && { webhookUrl: data.webhookUrl }),
      ...(data.permissions !== undefined && { permissions: data.permissions }),
    },
  })

  return toAgentResponse(agent)
}

export async function deactivateAgent(agentId: string): Promise<void> {
  const agent = await prisma.agentRegistration.findUnique({
    where: { id: agentId },
  })

  if (!agent) {
    throw new Error("Agent not found")
  }

  // Revoke all API keys for the agent's user that are associated with this agent
  const apiKeys = await prisma.apiKey.findMany({
    where: {
      userId: agent.userId,
      name: `agent-${agentId}`,
      revokedAt: null,
    },
  })

  for (const key of apiKeys) {
    await revokeApiKey(key.id, agent.userId)
  }

  await prisma.agentRegistration.update({
    where: { id: agentId },
    data: { isActive: false },
  })
}

export async function getAgentStats(agentId: string, days: number = 30) {
  const since = new Date()
  since.setDate(since.getDate() - days)

  const stats = await prisma.agentUsageStats.findMany({
    where: {
      agentId,
      date: { gte: since },
    },
    orderBy: { date: "asc" },
  })

  const totals = stats.reduce(
    (acc, s) => ({
      totalRequests: acc.totalRequests + s.requestCount,
      totalSuccess: acc.totalSuccess + s.successCount,
      totalErrors: acc.totalErrors + s.errorCount,
    }),
    { totalRequests: 0, totalSuccess: 0, totalErrors: 0 }
  )

  return {
    agentId,
    period: { days, since: since.toISOString() },
    ...totals,
    daily: stats,
  }
}

export async function getAgentByUserId(
  userId: string
): Promise<AgentRegistrationResponse | null> {
  const agent = await prisma.agentRegistration.findFirst({
    where: { userId, isActive: true },
  })

  if (!agent) return null
  return toAgentResponse(agent)
}

function toAgentResponse(agent: {
  id: string
  name: string
  description: string | null
  type: string
  userId: string
  webhookUrl: string | null
  permissions: string[]
  rateLimit: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}): AgentRegistrationResponse {
  return {
    id: agent.id,
    name: agent.name,
    description: agent.description,
    type: agent.type,
    userId: agent.userId,
    webhookUrl: agent.webhookUrl,
    permissions: agent.permissions,
    rateLimit: agent.rateLimit,
    isActive: agent.isActive,
    createdAt: agent.createdAt,
    updatedAt: agent.updatedAt,
  }
}
