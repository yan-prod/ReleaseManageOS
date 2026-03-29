import type { TeamRole } from "@prisma/client"

export interface TeamCreateInput {
  name: string
  description?: string
}

export interface TeamUpdateInput {
  name?: string
  description?: string
}

export interface TeamResponse {
  id: string
  name: string
  description: string | null
  slug: string
  membersCount: number
  servicesCount: number
  createdAt: Date
  updatedAt: Date
}

export interface ServiceCreateInput {
  name: string
  description?: string
  repoUrl?: string
  techStack?: string[]
  deployTarget?: string
  teamId: string
}

export interface ServiceUpdateInput {
  name?: string
  description?: string
  repoUrl?: string
  techStack?: string[]
  deployTarget?: string
  teamId?: string
}

export interface ServiceResponse {
  id: string
  name: string
  description: string | null
  repoUrl: string | null
  techStack: string[]
  deployTarget: string | null
  teamId: string
  teamName: string
  isActive: boolean
  dependencies: { id: string; name: string }[]
  createdAt: Date
  updatedAt: Date
}

export interface TeamMemberInput {
  userId: string
  role?: TeamRole
}

export interface TeamMemberResponse {
  id: string
  userId: string
  userName: string | null
  userEmail: string | null
  role: TeamRole
  joinedAt: Date
}
