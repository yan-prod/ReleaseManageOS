import { NextRequest } from "next/server"
import {
  requireAuth,
  requirePermission,
  AuthError,
} from "@/modules/auth/services/auth-guard"
import { Permission } from "@/modules/auth/services/permissions"
import {
  createRelease,
  listReleases,
} from "@/modules/releases/services/release-service"
import { successResponse, errorResponse } from "@/lib/api-utils"
import type { ReleaseStatus, ReleaseType } from "@prisma/client"

export async function POST(request: NextRequest) {
  try {
    const session = await requirePermission(Permission.CREATE_RELEASE)
    const body = await request.json()

    if (!body.name || !body.version || !body.type) {
      return errorResponse(
        "Name, version, and type are required.",
        400,
        "VALIDATION_ERROR"
      )
    }

    const release = await createRelease(body, session.user.id)
    return successResponse(release, 201)
  } catch (err) {
    if (err instanceof AuthError) {
      return errorResponse(err.message, err.statusCode, "UNAUTHORIZED")
    }
    console.error("Error creating release:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}

export async function GET(request: NextRequest) {
  try {
    await requireAuth()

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
    if (err instanceof AuthError) {
      return errorResponse(err.message, err.statusCode, "UNAUTHORIZED")
    }
    console.error("Error listing releases:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
