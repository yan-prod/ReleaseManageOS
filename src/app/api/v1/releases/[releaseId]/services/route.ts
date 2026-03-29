import { NextRequest } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { hasPermission, Permission } from "@/modules/auth/services/permissions"
import {
  addService,
  removeService,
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

export async function POST(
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

    if (!body.serviceId) {
      return errorResponse("serviceId is required.", 400, "VALIDATION_ERROR")
    }

    const release = await addService(releaseId, body.serviceId)
    return successResponse(release, 201)
  } catch (err) {
    console.error("Error adding service to release:", err)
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

    if (!hasPermission(user.role, Permission.UPDATE_RELEASE)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const { releaseId } = await params
    const body = await request.json()

    if (!body.serviceId) {
      return errorResponse("serviceId is required.", 400, "VALIDATION_ERROR")
    }

    await removeService(releaseId, body.serviceId)
    return successResponse({ message: "Service removed from release." })
  } catch (err) {
    console.error("Error removing service from release:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
