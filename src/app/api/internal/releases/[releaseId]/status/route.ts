import { NextRequest } from "next/server"
import {
  requirePermission,
  AuthError,
} from "@/modules/auth/services/auth-guard"
import { Permission } from "@/modules/auth/services/permissions"
import { transitionStatus } from "@/modules/releases/services/release-service"
import { successResponse, errorResponse } from "@/lib/api-utils"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ releaseId: string }> }
) {
  try {
    const session = await requirePermission(Permission.UPDATE_RELEASE)

    const { releaseId } = await params
    const body = await request.json()

    if (!body.status) {
      return errorResponse("Status is required.", 400, "VALIDATION_ERROR")
    }

    const updated = await transitionStatus(
      releaseId,
      body.status,
      session.user.id
    )
    return successResponse(updated)
  } catch (err) {
    if (err instanceof AuthError) {
      return errorResponse(err.message, err.statusCode, "UNAUTHORIZED")
    }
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
