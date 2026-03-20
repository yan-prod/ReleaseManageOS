import { NextRequest, NextResponse } from "next/server"
import { validateApiKey } from "@/modules/auth/services/api-key-auth"
import { prisma } from "@/lib/db"
import { checkRateLimit } from "../services/rate-limiter"
import type { AgentContext, RateLimitInfo } from "../types"
import { errorResponse } from "@/lib/api-utils"

export type AgentRouteHandler = (
  request: NextRequest,
  context: {
    params: Promise<Record<string, string>>
    agent: AgentContext
    rateLimit: RateLimitInfo
  }
) => Promise<NextResponse>

function extractApiKey(request: NextRequest): string | null {
  // Check Authorization header (Bearer token)
  const authHeader = request.headers.get("authorization")
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7)
  }

  // Check X-API-Key header
  const apiKeyHeader = request.headers.get("x-api-key")
  if (apiKeyHeader) {
    return apiKeyHeader
  }

  return null
}

export function withAgentAuth(handler: AgentRouteHandler) {
  return async function agentAuthHandler(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> }
  ): Promise<NextResponse> {
    const apiKey = extractApiKey(request)

    if (!apiKey) {
      return errorResponse("Missing API key. Provide via Authorization: Bearer <key> or X-API-Key header.", 401, "UNAUTHORIZED")
    }

    // Validate the API key
    const user = await validateApiKey(apiKey)
    if (!user) {
      return errorResponse("Invalid or expired API key.", 401, "INVALID_API_KEY")
    }

    // Check user is of type AGENT
    if (user.type !== "AGENT") {
      return errorResponse("API key does not belong to an agent user.", 403, "NOT_AGENT")
    }

    // Load the AgentRegistration
    const agentReg = await prisma.agentRegistration.findFirst({
      where: { userId: user.id, isActive: true },
    })

    if (!agentReg) {
      return errorResponse("No active agent registration found.", 403, "NO_AGENT_REGISTRATION")
    }

    // Check rate limit
    const rateLimitInfo = await checkRateLimit(agentReg.id, agentReg.rateLimit)

    if (rateLimitInfo.remaining <= 0) {
      const retryAfter = rateLimitInfo.reset - Math.floor(Date.now() / 1000)
      const response = errorResponse(
        "Rate limit exceeded. Try again later.",
        429,
        "RATE_LIMIT_EXCEEDED"
      )
      response.headers.set("Retry-After", String(Math.max(retryAfter, 1)))
      response.headers.set("X-RateLimit-Limit", String(rateLimitInfo.limit))
      response.headers.set("X-RateLimit-Remaining", "0")
      response.headers.set("X-RateLimit-Reset", String(rateLimitInfo.reset))
      return response
    }

    const agentContext: AgentContext = {
      agentId: agentReg.id,
      userId: user.id,
      permissions: agentReg.permissions,
      rateLimit: agentReg.rateLimit,
    }

    const response = await handler(request, {
      params: context.params,
      agent: agentContext,
      rateLimit: rateLimitInfo,
    })

    // Attach rate limit headers to successful responses
    response.headers.set("X-RateLimit-Limit", String(rateLimitInfo.limit))
    response.headers.set("X-RateLimit-Remaining", String(rateLimitInfo.remaining))
    response.headers.set("X-RateLimit-Reset", String(rateLimitInfo.reset))

    return response
  }
}
