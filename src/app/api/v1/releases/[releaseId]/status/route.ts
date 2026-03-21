import { NextRequest } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { hasPermission, Permission } from "@/modules/auth/services/permissions"
import { transitionStatus } from "@/modules/releases/services/release-service"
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

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ releaseId: string }> }
) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    if (!hasPermission(user.role, Permission.UPDATE_RELEASE)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const { releaseId } = await params
    const body = await request.json()

    if (!body.status) {
      return errorResponse("Status is required.", 400, "VALIDATION_ERROR")
    }

    const updated = await transitionStatus(releaseId, body.status, user.id)
    return successResponse(updated)
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Internal server error."
    if (
      message.includes("Invalid status transition") ||
      message.includes("Release not found")
    ) {
      const status = message.includes("not found") ? 404 : 400
      return errorResponse(message, status, "VALIDATION_ERROR")
    }
    console.error("Error transitioning release status:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
