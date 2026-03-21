import { NextRequest } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { hasPermission, Permission } from "@/modules/auth/services/permissions"
import {
  getRelease,
  updateRelease,
  deleteRelease,
} from "@/modules/releases/services/release-service"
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
  { params }: { params: Promise<{ releaseId: string }> }
) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    if (!hasPermission(user.role, Permission.VIEW_RELEASE)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const { releaseId } = await params
    const release = await getRelease(releaseId)

    if (!release) {
      return errorResponse("Release not found.", 404, "NOT_FOUND")
    }

    return successResponse(release)
  } catch (err) {
    console.error("Error getting release:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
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
    const existing = await getRelease(releaseId)
    if (!existing) {
      return errorResponse("Release not found.", 404, "NOT_FOUND")
    }

    const body = await request.json()
    const updated = await updateRelease(releaseId, body, user.id)

    return successResponse(updated)
  } catch (err) {
    console.error("Error updating release:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ releaseId: string }> }
) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    if (!hasPermission(user.role, Permission.DELETE_RELEASE)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const { releaseId } = await params
    const existing = await getRelease(releaseId)
    if (!existing) {
      return errorResponse("Release not found.", 404, "NOT_FOUND")
    }

    await deleteRelease(releaseId)

    return new Response(null, { status: 204 })
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Internal server error."
    if (message.includes("Only releases in")) {
      return errorResponse(message, 400, "VALIDATION_ERROR")
    }
    console.error("Error deleting release:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
