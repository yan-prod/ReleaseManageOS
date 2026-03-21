import { NextRequest } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { hasPermission, Permission } from "@/modules/auth/services/permissions"
import {
  getService,
  updateService,
  deleteService,
} from "@/modules/teams/services/service-service"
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
  { params }: { params: Promise<{ serviceId: string }> }
) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    const { serviceId } = await params
    const service = await getService(serviceId)

    if (!service) {
      return errorResponse("Service not found.", 404, "NOT_FOUND")
    }

    return successResponse(service)
  } catch (err) {
    console.error("Error getting service:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ serviceId: string }> }
) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    if (!hasPermission(user.role, Permission.MANAGE_TEAMS)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const { serviceId } = await params
    const existing = await getService(serviceId)
    if (!existing) {
      return errorResponse("Service not found.", 404, "NOT_FOUND")
    }

    const body = await request.json()
    const updated = await updateService(serviceId, body)

    return successResponse(updated)
  } catch (err) {
    console.error("Error updating service:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ serviceId: string }> }
) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    if (!hasPermission(user.role, Permission.MANAGE_TEAMS)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const { serviceId } = await params
    const existing = await getService(serviceId)
    if (!existing) {
      return errorResponse("Service not found.", 404, "NOT_FOUND")
    }

    await deleteService(serviceId)

    return successResponse({ message: "Service deactivated successfully." })
  } catch (err) {
    console.error("Error deleting service:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
