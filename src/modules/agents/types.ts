export interface AgentRegistrationInput {
  name: string
  description?: string
  type: string // claude, codex, custom
  webhookUrl?: string
  permissions?: string[]
}

export interface AgentRegistrationResponse {
  id: string
  name: string
  description: string | null
  type: string
  userId: string
  webhookUrl: string | null
  permissions: string[]
  rateLimit: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface AgentContext {
  agentId: string
  userId: string
  permissions: string[]
  rateLimit: number
}

export interface WebhookEvent {
  event: string
  data: unknown
  timestamp: string
  agentId: string
}

export interface RateLimitInfo {
  limit: number
  remaining: number
  reset: number // Unix timestamp in seconds
}
