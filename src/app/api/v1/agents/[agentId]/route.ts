import { NextRequest } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { hasPermission, Permission } from "@/modules/auth/services/permissions"
import {
  getAgent,
  updateAgent,
  deactivateAgent,
} from "@/modules/agents/services/agent-service"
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

    return successResponse(agent)
  } catch (err) {
    console.error("Error getting agent:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}

export async function PATCH(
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
    const existing = await getAgent(agentId)
    if (!existing) {
      return errorResponse("Agent not found.", 404, "NOT_FOUND")
    }

    const body = await request.json()
    const updated = await updateAgent(agentId, body)

    return successResponse(updated)
  } catch (err) {
    console.error("Error updating agent:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}

export async function DELETE(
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
    const existing = await getAgent(agentId)
    if (!existing) {
      return errorResponse("Agent not found.", 404, "NOT_FOUND")
    }

    await deactivateAgent(agentId)

    return successResponse({ message: "Agent deactivated successfully." })
  } catch (err) {
    console.error("Error deactivating agent:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
