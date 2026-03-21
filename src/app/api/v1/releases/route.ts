import { NextRequest } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { hasPermission, Permission } from "@/modules/auth/services/permissions"
import {
  createRelease,
  listReleases,
} from "@/modules/releases/services/release-service"
import { successResponse, errorResponse } from "@/lib/api-utils"
import type { ReleaseStatus, ReleaseType } from "@prisma/client"

async function authenticateRequest(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  const apiKeyHeader = request.headers.get("x-api-key")
  const key = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : apiKeyHeader

  if (!key) return null
  return validateApiKey(key)
}

export async function POST(request: NextRequest) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    if (!hasPermission(user.role, Permission.CREATE_RELEASE)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const body = await request.json()

    if (!body.name || !body.version || !body.type) {
      return errorResponse(
        "Name, version, and type are required.",
        400,
        "VALIDATION_ERROR"
      )
    }

    const release = await createRelease(body, user.id)
    return successResponse(release, 201)
  } catch (err) {
    console.error("Error creating release:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    if (!hasPermission(user.role, Permission.VIEW_RELEASE)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const { searchParams } = new URL(request.url)
    const filters = {
      status: (searchParams.get("status") as ReleaseStatus) || undefined,
      type: (searchParams.get("type") as ReleaseType) || undefined,
      teamId: searchParams.get("teamId") || undefined,
      serviceId: searchParams.get("serviceId") || undefined,
      search: searchParams.get("search") || undefined,
    }

    const releases = await listReleases(filters)
    return successResponse(releases)
  } catch (err) {
    console.error("Error listing releases:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
