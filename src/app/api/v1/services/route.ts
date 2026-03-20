import { NextRequest } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { hasPermission, Permission } from "@/modules/auth/services/permissions"
import {
  createService,
  listServices,
} from "@/modules/teams/services/service-service"
import { successResponse, errorResponse } from "@/lib/api-utils"

async function authenticateRequest(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  const apiKeyHeader = request.headers.get("x-api-key")
  const key = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : apiKeyHeader

  if (!key) return null
  return validateApiKey(key)
}

export async function POST(request: NextRequest) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    if (!hasPermission(user.role, Permission.MANAGE_TEAMS)) {
      return errorResponse("Insufficient permissions.", 403, "FORBIDDEN")
    }

    const body = await request.json()

    if (!body.name || !body.teamId) {
      return errorResponse("Name and teamId are required.", 400, "VALIDATION_ERROR")
    }

    const service = await createService({
      name: body.name,
      description: body.description,
      repoUrl: body.repoUrl,
      techStack: body.techStack,
      deployTarget: body.deployTarget,
      teamId: body.teamId,
    })

    return successResponse(service, 201)
  } catch (err) {
    console.error("Error creating service:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await authenticateRequest(request)
    if (!user) {
      return errorResponse("Authentication required.", 401, "UNAUTHORIZED")
    }

    const { searchParams } = new URL(request.url)
    const teamId = searchParams.get("teamId") ?? undefined

    const services = await listServices(teamId)
    return successResponse(services)
  } catch (err) {
    console.error("Error listing services:", err)
    return errorResponse("Internal server error.", 500, "INTERNAL_ERROR")
  }
}
