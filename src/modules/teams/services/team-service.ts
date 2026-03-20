import { prisma } from "@/lib/db"
import type { TeamRole } from "@prisma/client"
import type {
  TeamCreateInput,
  TeamUpdateInput,
  TeamResponse,
  TeamMemberResponse,
} from "../types"

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

export async function createTeam(input: TeamCreateInput): Promise<TeamResponse> {
  const slug = slugify(input.name)

  const team = await prisma.team.create({
    data: {
      name: input.name,
      description: input.description ?? null,
      slug,
    },
    include: {
      _count: {
        select: { members: true, services: true },
      },
    },
  })

  return toTeamResponse(team)
}

export async function getTeam(teamId: string): Promise<TeamResponse | null> {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    include: {
      _count: {
        select: { members: true, services: true },
      },
    },
  })

  if (!team) return null
  return toTeamResponse(team)
}

export async function listTeams(): Promise<TeamResponse[]> {
  const teams = await prisma.team.findMany({
    include: {
      _count: {
        select: { members: true, services: true },
      },
    },
    orderBy: { name: "asc" },
  })

  return teams.map(toTeamResponse)
}

export async function updateTeam(
  teamId: string,
  input: TeamUpdateInput
): Promise<TeamResponse> {
  const data: Record<string, unknown> = {}

  if (input.name !== undefined) {
    data.name = input.name
    data.slug = slugify(input.name)
  }
  if (input.description !== undefined) {
    data.description = input.description
  }

  const team = await prisma.team.update({
    where: { id: teamId },
    data,
    include: {
      _count: {
        select: { members: true, services: true },
      },
    },
  })

  return toTeamResponse(team)
}

export async function deleteTeam(teamId: string): Promise<void> {
  await prisma.team.delete({
    where: { id: teamId },
  })
}

export async function addMember(
  teamId: string,
  userId: string,
  role: TeamRole = "MEMBER"
): Promise<TeamMemberResponse> {
  const member = await prisma.teamMember.create({
    data: {
      teamId,
      userId,
      role,
    },
    include: {
      user: {
        select: { name: true, email: true },
      },
    },
  })

  return toMemberResponse(member)
}

export async function removeMember(
  teamId: string,
  userId: string
): Promise<void> {
  await prisma.teamMember.delete({
    where: {
      teamId_userId: { teamId, userId },
    },
  })
}

export async function getTeamMembers(
  teamId: string
): Promise<TeamMemberResponse[]> {
  const members = await prisma.teamMember.findMany({
    where: { teamId },
    include: {
      user: {
        select: { name: true, email: true },
      },
    },
    orderBy: { joinedAt: "asc" },
  })

  return members.map(toMemberResponse)
}

// Exported for testing
export { slugify }

function toTeamResponse(team: {
  id: string
  name: string
  description: string | null
  slug: string
  createdAt: Date
  updatedAt: Date
  _count: { members: number; services: number }
}): TeamResponse {
  return {
    id: team.id,
    name: team.name,
    description: team.description,
    slug: team.slug,
    membersCount: team._count.members,
    servicesCount: team._count.services,
    createdAt: team.createdAt,
    updatedAt: team.updatedAt,
  }
}

function toMemberResponse(member: {
  id: string
  userId: string
  role: TeamRole
  joinedAt: Date
  user: { name: string | null; email: string | null }
}): TeamMemberResponse {
  return {
    id: member.id,
    userId: member.userId,
    userName: member.user.name,
    userEmail: member.user.email,
    role: member.role,
    joinedAt: member.joinedAt,
  }
}
