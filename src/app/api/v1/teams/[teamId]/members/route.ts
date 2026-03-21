import { NextRequest } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { hasPermission, Permission } from "@/modules/auth/services/permissions"
import {
  addMember,
  removeMember,
  getTeamMembers,
} from "@/modules/teams/services/team-service"
import { successResponse, errorResponse } from "@/lib/api-utils"

async function authenticateRequest(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  const apiKeyHeader = request.headers.get("x-api-key")
  const key = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : apiKeyHeader

  if (!key) return null
  return validateApiKey(key)
}

export async function POST(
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
    const body = await request.json()

    if (!body.userId) {
      return errorResponse("userId is required.", 400, "VALIDATION_ERROR")
    }

    const member = await addMember(teamId, body.userId, body.role)
    return successResponse(member, 201)
  } catch (err) {
    console.error("Error adding team member:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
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
    const members = await getTeamMembers(teamId)
    return successResponse(members)
  } catch (err) {
    console.error("Error listing team members:", err)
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
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return errorResponse("userId query parameter is required.", 400, "VALIDATION_ERROR")
    }

    await removeMember(teamId, userId)

    return successResponse({ message: "Member removed successfully." })
  } catch (err) {
    console.error("Error removing team member:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
