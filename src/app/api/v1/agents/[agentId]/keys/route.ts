import { NextRequest } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { hasPermission, Permission } from "@/modules/auth/services/permissions"
import { getAgent } from "@/modules/agents/services/agent-service"
import {
  generateApiKey,
  listApiKeys,
} from "@/modules/auth/services/api-key-service"
import { successResponse, errorResponse } from "@/lib/api-utils"

async function authenticateRequest(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  const apiKeyHeader = request.headers.get("x-api-key")
  const key = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : apiKeyHeader

  if (!key) return null
  return validateApiKey(key)
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ agentId: string }> }
) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    if (!hasPermission(user.role, Permission.MANAGE_AGENTS)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const { agentId } = await params
    const agent = await getAgent(agentId)
    if (!agent) {
      return errorResponse("Agent not found.", 404, "NOT_FOUND")
    }

    const body = await request.json().catch(() => ({}))
    const name = body.name || `agent-${agentId}`
    const scopes = body.scopes || ["agent:access"]

    const apiKey = await generateApiKey(agent.userId, name, scopes)

    return successResponse(apiKey, 201)
  } catch (err) {
    console.error("Error generating API key:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ agentId: string }> }
) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    if (!hasPermission(user.role, Permission.MANAGE_AGENTS)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const { agentId } = await params
    const agent = await getAgent(agentId)
    if (!agent) {
      return errorResponse("Agent not found.", 404, "NOT_FOUND")
    }

    const keys = await listApiKeys(agent.userId)

    return successResponse(keys)
  } catch (err) {
    console.error("Error listing API keys:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
