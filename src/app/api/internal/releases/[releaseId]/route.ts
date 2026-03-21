import { NextRequest } from "next/server"
import {
  requireAuth,
  requirePermission,
  AuthError,
} from "@/modules/auth/services/auth-guard"
import { Permission } from "@/modules/auth/services/permissions"
import {
  getRelease,
  updateRelease,
} from "@/modules/releases/services/release-service"
import { successResponse, errorResponse } from "@/lib/api-utils"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ releaseId: string }> }
) {
  try {
    await requireAuth()

    const { releaseId } = await params
    const release = await getRelease(releaseId)

    if (!release) {
      return errorResponse("Release not found.", 404, "NOT_FOUND")
    }

    return successResponse(release)
  } catch (err) {
    if (err instanceof AuthError) {
      return errorResponse(err.message, err.statusCode, "UNAUTHORIZED")
    }
    console.error("Error getting release:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ releaseId: string }> }
) {
  try {
    const session = await requirePermission(Permission.UPDATE_RELEASE)

    const { releaseId } = await params
    const existing = await getRelease(releaseId)
    if (!existing) {
      return errorResponse("Release not found.", 404, "NOT_FOUND")
    }

    const body = await request.json()
    const updated = await updateRelease(releaseId, body, session.user.id)

    return successResponse(updated)
  } catch (err) {
    if (err instanceof AuthError) {
      return errorResponse(err.message, err.statusCode, "UNAUTHORIZED")
    }
    console.error("Error updating release:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
