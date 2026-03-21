import { prisma } from "@/lib/db"
import type { Prisma } from "@prisma/client"
import { validateTransition, getNextStatuses } from "./release-state-machine"
import type {
  ReleaseCreateInput,
  ReleaseUpdateInput,
  ReleaseResponse,
  ReleaseListItem,
  ReleaseFilters,
  ReleaseItemInput,
  ReleaseItemResponse,
} from "../types"

const RELEASE_INCLUDE = {
  createdBy: {
    select: { id: true, name: true, email: true },
  },
  updatedBy: {
    select: { id: true, name: true, email: true },
  },
  releaseTeams: {
    include: {
      team: { select: { id: true, name: true } },
    },
  },
  releaseServices: {
    include: {
      service: { select: { id: true, name: true } },
    },
  },
  releaseItems: {
    orderBy: { createdAt: "desc" as const },
  },
} satisfies Prisma.ReleaseInclude

function toReleaseResponse(release: any): ReleaseResponse {
  return {
    id: release.id,
    name: release.name,
    version: release.version,
    description: release.description,
    type: release.type,
    status: release.status,
    targetDate: release.targetDate,
    actualDate: release.actualDate,
    createdBy: release.createdBy,
    updatedBy: release.updatedBy,
    teams: release.releaseTeams.map(
      (rt: { id: string; team: { id: string; name: string } }) => ({
        id: rt.id,
        teamId: rt.team.id,
        name: rt.team.name,
      })
    ),
    services: release.releaseServices.map(
      (rs: { id: string; service: { id: string; name: string } }) => ({
        id: rs.id,
        serviceId: rs.service.id,
        name: rs.service.name,
      })
    ),
    items: release.releaseItems.map(toItemResponse),
    createdAt: release.createdAt,
    updatedAt: release.updatedAt,
  }
}

function toItemResponse(item: any): ReleaseItemResponse {
  return {
    id: item.id,
    source: item.source,
    externalId: item.externalId,
    title: item.title,
    status: item.status,
    url: item.url,
    createdAt: item.createdAt,
  }
}

function toReleaseListItem(release: any): ReleaseListItem {
  return {
    id: release.id,
    name: release.name,
    version: release.version,
    type: release.type,
    status: release.status,
    targetDate: release.targetDate,
    teamsCount: release._count.releaseTeams,
    servicesCount: release._count.releaseServices,
    createdBy: {
      id: release.createdBy.id,
      name: release.createdBy.name,
    },
    createdAt: release.createdAt,
    updatedAt: release.updatedAt,
  }
}

export async function createRelease(
  input: ReleaseCreateInput,
  userId: string
): Promise<ReleaseResponse> {
  const release = await prisma.release.create({
    data: {
      name: input.name,
      version: input.version,
      type: input.type,
      description: input.description ?? null,
      targetDate: input.targetDate ? new Date(input.targetDate) : null,
      createdById: userId,
      ...(input.teamIds?.length && {
        releaseTeams: {
          create: input.teamIds.map((teamId) => ({ teamId })),
        },
      }),
      ...(input.serviceIds?.length && {
        releaseServices: {
          create: input.serviceIds.map((serviceId) => ({ serviceId })),
        },
      }),
    },
    include: RELEASE_INCLUDE,
  })

  return toReleaseResponse(release)
}

export async function getRelease(
  releaseId: string
): Promise<ReleaseResponse | null> {
  const release = await prisma.release.findUnique({
    where: { id: releaseId },
    include: RELEASE_INCLUDE,
  })

  if (!release) return null
  return toReleaseResponse(release)
}

export async function listReleases(
  filters?: ReleaseFilters
): Promise<ReleaseListItem[]> {
  const where: Prisma.ReleaseWhereInput = {}

  if (filters?.status) {
    where.status = filters.status
  }

  if (filters?.type) {
    where.type = filters.type
  }

  if (filters?.teamId) {
    where.releaseTeams = {
      some: { teamId: filters.teamId },
    }
  }

  if (filters?.serviceId) {
    where.releaseServices = {
      some: { serviceId: filters.serviceId },
    }
  }

  if (filters?.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { version: { contains: filters.search, mode: "insensitive" } },
      { description: { contains: filters.search, mode: "insensitive" } },
    ]
  }

  const releases = await prisma.release.findMany({
    where,
    include: {
      createdBy: {
        select: { id: true, name: true },
      },
      _count: {
        select: { releaseTeams: true, releaseServices: true },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return releases.map(toReleaseListItem)
}

export async function updateRelease(
  releaseId: string,
  input: ReleaseUpdateInput,
  userId: string
): Promise<ReleaseResponse> {
  const data: Prisma.ReleaseUpdateInput = {
    updatedBy: { connect: { id: userId } },
  }

  if (input.name !== undefined) data.name = input.name
  if (input.version !== undefined) data.version = input.version
  if (input.type !== undefined) data.type = input.type
  if (input.description !== undefined) data.description = input.description
  if (input.targetDate !== undefined) {
    data.targetDate = input.targetDate ? new Date(input.targetDate) : null
  }

  const release = await prisma.release.update({
    where: { id: releaseId },
    data,
    include: RELEASE_INCLUDE,
  })

  return toReleaseResponse(release)
}

export async function transitionStatus(
  releaseId: string,
  newStatus: string,
  userId: string
): Promise<ReleaseResponse> {
  const release = await prisma.release.findUnique({
    where: { id: releaseId },
    select: { status: true, type: true },
  })

  if (!release) {
    throw new Error("Release not found.")
  }

  validateTransition(
    release.status,
    newStatus as import("@prisma/client").ReleaseStatus,
    release.type
  )

  const data: Prisma.ReleaseUpdateInput = {
    status: newStatus as import("@prisma/client").ReleaseStatus,
    updatedBy: { connect: { id: userId } },
  }

  // Set actualDate when deployed
  if (newStatus === "DEPLOYED") {
    data.actualDate = new Date()
  }

  const updated = await prisma.release.update({
    where: { id: releaseId },
    data,
    include: RELEASE_INCLUDE,
  })

  return toReleaseResponse(updated)
}

export async function deleteRelease(releaseId: string): Promise<void> {
  const release = await prisma.release.findUnique({
    where: { id: releaseId },
    select: { status: true },
  })

  if (!release) {
    throw new Error("Release not found.")
  }

  if (release.status !== "DRAFT" && release.status !== "CANCELLED") {
    throw new Error(
      "Only releases in DRAFT or CANCELLED status can be deleted."
    )
  }

  await prisma.release.delete({
    where: { id: releaseId },
  })
}

export async function addTeam(
  releaseId: string,
  teamId: string
): Promise<ReleaseResponse> {
  await prisma.releaseTeam.create({
    data: { releaseId, teamId },
  })

  const release = await prisma.release.findUnique({
    where: { id: releaseId },
    include: RELEASE_INCLUDE,
  })

  return toReleaseResponse(release)
}

export async function removeTeam(
  releaseId: string,
  teamId: string
): Promise<void> {
  await prisma.releaseTeam.delete({
    where: {
      releaseId_teamId: { releaseId, teamId },
    },
  })
}

export async function addService(
  releaseId: string,
  serviceId: string
): Promise<ReleaseResponse> {
  await prisma.releaseService.create({
    data: { releaseId, serviceId },
  })

  const release = await prisma.release.findUnique({
    where: { id: releaseId },
    include: RELEASE_INCLUDE,
  })

  return toReleaseResponse(release)
}

export async function removeService(
  releaseId: string,
  serviceId: string
): Promise<void> {
  await prisma.releaseService.delete({
    where: {
      releaseId_serviceId: { releaseId, serviceId },
    },
  })
}

export async function addItem(
  releaseId: string,
  item: ReleaseItemInput
): Promise<ReleaseItemResponse> {
  const created = await prisma.releaseItem.create({
    data: {
      releaseId,
      source: item.source,
      externalId: item.externalId,
      title: item.title ?? null,
      status: item.status ?? null,
      url: item.url ?? null,
    },
  })

  return toItemResponse(created)
}

export async function removeItem(
  releaseId: string,
  itemId: string
): Promise<void> {
  await prisma.releaseItem.delete({
    where: {
      id: itemId,
      releaseId,
    },
  })
}

export async function listItems(
  releaseId: string
): Promise<ReleaseItemResponse[]> {
  const items = await prisma.releaseItem.findMany({
    where: { releaseId },
    orderBy: { createdAt: "desc" },
  })

  return items.map(toItemResponse)
}

export { getNextStatuses }
