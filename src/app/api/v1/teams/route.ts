import { NextRequest } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { hasPermission, Permission } from "@/modules/auth/services/permissions"
import { createTeam, listTeams } from "@/modules/teams/services/team-service"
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

    if (!hasPermission(user.role, Permission.MANAGE_TEAMS)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const body = await request.json()

    if (!body.name) {
      return errorResponse("Name is required.", 400, "VALIDATION_ERROR")
    }

    const team = await createTeam({
      name: body.name,
      description: body.description,
    })

    return successResponse(team, 201)
  } catch (err) {
    console.error("Error creating team:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    const teams = await listTeams()
    return successResponse(teams)
  } catch (err) {
    console.error("Error listing teams:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
