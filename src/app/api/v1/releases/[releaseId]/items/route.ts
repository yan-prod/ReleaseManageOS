import { NextRequest } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { hasPermission, Permission } from "@/modules/auth/services/permissions"
import {
  addItem,
  removeItem,
  listItems,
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

    if (!body.source || !body.externalId) {
      return errorResponse(
        "source and externalId are required.",
        400,
        "VALIDATION_ERROR"
      )
    }

    const item = await addItem(releaseId, body)
    return successResponse(item, 201)
  } catch (err) {
    console.error("Error adding item to release:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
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
    const items = await listItems(releaseId)
    return successResponse(items)
  } catch (err) {
    console.error("Error listing release items:", err)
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

    if (!body.itemId) {
      return errorResponse("itemId is required.", 400, "VALIDATION_ERROR")
    }

    await removeItem(releaseId, body.itemId)
    return successResponse({ message: "Item removed from release." })
  } catch (err) {
    console.error("Error removing item from release:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
