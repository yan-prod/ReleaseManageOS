import { NextRequest } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { hasPermission, Permission } from "@/modules/auth/services/permissions"
import {
  addDependency,
  removeDependency,
  getServiceDependencies,
} from "@/modules/teams/services/service-service"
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
    const body = await request.json()

    if (!body.dependsOnId) {
      return errorResponse("dependsOnId is required.", 400, "VALIDATION_ERROR")
    }

    const dependency = await addDependency(serviceId, body.dependsOnId)
    return successResponse(dependency, 201)
  } catch (err) {
    if (err instanceof Error && err.message === "A service cannot depend on itself") {
      return errorResponse(err.message, 400, "VALIDATION_ERROR")
    }
    console.error("Error adding dependency:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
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
    const dependencies = await getServiceDependencies(serviceId)
    return successResponse(dependencies)
  } catch (err) {
    console.error("Error listing dependencies:", err)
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
    const { searchParams } = new URL(request.url)
    const dependsOnId = searchParams.get("dependsOnId")

    if (!dependsOnId) {
      return errorResponse("dependsOnId query parameter is required.", 400, "VALIDATION_ERROR")
    }

    await removeDependency(serviceId, dependsOnId)

    return successResponse({ message: "Dependency removed successfully." })
  } catch (err) {
    console.error("Error removing dependency:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
