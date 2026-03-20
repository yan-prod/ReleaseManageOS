import { NextRequest } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { hasPermission, Permission } from "@/modules/auth/services/permissions"
import { registerAgent, listAgents } from "@/modules/agents/services/agent-service"
import { successResponse, errorResponse } from "@/lib/api-utils"

async function authenticateRequest(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  const apiKeyHeader = request.headers.get("x-api-key")
  const key = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : apiKeyHeader

  if (!key) return null

  return validateApiKey(key)
}

export async function POST(request: NextRequest) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    if (!hasPermission(user.role, Permission.MANAGE_AGENTS)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const body = await request.json()

    if (!body.name || !body.type) {
      return errorResponse("Name and type are required.", 400, "VALIDATION_ERROR")
    }

    const validTypes = ["claude", "codex", "custom"]
    if (!validTypes.includes(body.type)) {
      return errorResponse(
        `Invalid agent type. Must be one of: ${validTypes.join(", ")}`,
        400,
        "VALIDATION_ERROR"
      )
    }

    const result = await registerAgent(user.id, {
      name: body.name,
      description: body.description,
      type: body.type,
      webhookUrl: body.webhookUrl,
      permissions: body.permissions,
    })

    return successResponse(result, 201)
  } catch (err) {
    console.error("Error registering agent:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    if (!hasPermission(user.role, Permission.MANAGE_AGENTS)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId") ?? undefined

    const agents = await listAgents(userId)
    return successResponse(agents)
  } catch (err) {
    console.error("Error listing agents:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
