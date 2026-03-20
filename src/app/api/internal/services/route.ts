import { NextRequest } from "next/server"
import { requireAuth } from "@/modules/auth/services/auth-guard"
import { listServices } from "@/modules/teams/services/service-service"
import { successResponse, errorResponse } from "@/lib/api-utils"

export async function GET(request: NextRequest) {
  try {
    await requireAuth()

    const { searchParams } = new URL(request.url)
    const teamId = searchParams.get("teamId") ?? undefined

    const services = await listServices(teamId)
    return successResponse(services)
  } catch (err) {
    if (err instanceof Error && err.name === "AuthError") {
      return errorResponse(err.message, 401, "UNAUTHORIZED")
    }
    console.error("Error listing services:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
