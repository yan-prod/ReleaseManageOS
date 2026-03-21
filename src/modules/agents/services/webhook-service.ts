import { prisma } from "@/lib/db"
import { createHmac } from "crypto"
import type { WebhookEvent } from "../types"

const MAX_RETRIES = 3
const INITIAL_BACKOFF_MS = 1000

export async function sendWebhook(
  agentId: string,
  event: string,
  data: unknown
): Promise<{ success: boolean; statusCode?: number; error?: string }> {
  const agent = await prisma.agentRegistration.findUnique({
    where: { id: agentId },
  })

  if (!agent || !agent.webhookUrl) {
    return { success: false, error: "Agent has no webhook URL configured" }
  }

  const webhookEvent: WebhookEvent = {
    event,
    data,
    timestamp: new Date().toISOString(),
    agentId,
  }

  const payload = JSON.stringify(webhookEvent)
  const signature = agent.webhookSecret
    ? createHmac("sha256", agent.webhookSecret).update(payload).digest("hex")
    : undefined

  let lastError: string | undefined
  let lastStatusCode: number | undefined

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(agent.webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(signature && { "X-Webhook-Signature": `sha256=${signature}` }),
          "X-Webhook-Event": event,
          "X-Webhook-Delivery": `${agentId}-${Date.now()}`,
        },
        body: payload,
      })

      lastStatusCode = response.status

      if (response.ok) {
        return { success: true, statusCode: response.status }
      }

      lastError = `HTTP ${response.status}: ${response.statusText}`
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Unknown error"
    }

    // Exponential backoff before retry
    if (attempt < MAX_RETRIES - 1) {
      const backoff = INITIAL_BACKOFF_MS * Math.pow(2, attempt)
      await new Promise((resolve) => setTimeout(resolve, backoff))
    }
  }

  console.error(
    `Webhook delivery failed for agent ${agentId}, event ${event}: ${lastError}`
  )

  return {
    success: false,
    statusCode: lastStatusCode,
    error: lastError,
  }
}
