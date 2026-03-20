import { NextRequest } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { hasPermission, Permission } from "@/modules/auth/services/permissions"
import {
  getTeam,
  updateTeam,
  deleteTeam,
} from "@/modules/teams/services/team-service"
import { successResponse, errorResponse } from "@/lib/api-utils"

async function authenticateRequest(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  const apiKeyHeader = request.headers.get("x-api-key")
  const key = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : apiKeyHeader

  if (!key) return null
  return validateApiKey(key)
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ teamId: string }> }
) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    const { teamId } = await params
    const team = await getTeam(teamId)

    if (!team) {
      return errorResponse("Team not found.", 404, "NOT_FOUND")
    }

    return successResponse(team)
  } catch (err) {
    console.error("Error getting team:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ teamId: string }> }
) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    if (!hasPermission(user.role, Permission.MANAGE_TEAMS)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const { teamId } = await params
    const existing = await getTeam(teamId)
    if (!existing) {
      return errorResponse("Team not found.", 404, "NOT_FOUND")
    }

    const body = await request.json()
    const updated = await updateTeam(teamId, body)

    return successResponse(updated)
  } catch (err) {
    console.error("Error updating team:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ teamId: string }> }
) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    if (!hasPermission(user.role, Permission.MANAGE_TEAMS)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const { teamId } = await params
    const existing = await getTeam(teamId)
    if (!existing) {
      return errorResponse("Team not found.", 404, "NOT_FOUND")
    }

    await deleteTeam(teamId)

    return successResponse({ message: "Team deleted successfully." })
  } catch (err) {
    console.error("Error deleting team:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
