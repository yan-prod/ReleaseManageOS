import { requireAuth } from "@/modules/auth/services/auth-guard"
import { listTeams } from "@/modules/teams/services/team-service"
import { successResponse, errorResponse } from "@/lib/api-utils"

export async function GET() {
  try {
    await requireAuth()

    const teams = await listTeams()
    return successResponse(teams)
  } catch (err) {
    if (err instanceof Error && err.name === "AuthError") {
      return errorResponse(err.message, 401, "UNAUTHORIZED")
    }
    console.error("Error listing teams:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
