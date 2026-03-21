import { prisma } from "@/lib/db"
import type {
  ServiceCreateInput,
  ServiceUpdateInput,
  ServiceResponse,
} from "../types"

export async function createService(
  input: ServiceCreateInput
): Promise<ServiceResponse> {
  const service = await prisma.service.create({
    data: {
      name: input.name,
      description: input.description ?? null,
      repoUrl: input.repoUrl ?? null,
      techStack: input.techStack ?? [],
      deployTarget: input.deployTarget ?? null,
      teamId: input.teamId,
    },
    include: {
      team: { select: { name: true } },
      dependencies: {
        include: { dependsOn: { select: { id: true, name: true } } },
      },
    },
  })

  return toServiceResponse(service)
}

export async function getService(
  serviceId: string
): Promise<ServiceResponse | null> {
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
    include: {
      team: { select: { name: true } },
      dependencies: {
        include: { dependsOn: { select: { id: true, name: true } } },
      },
    },
  })

  if (!service) return null
  return toServiceResponse(service)
}

export async function listServices(
  teamId?: string
): Promise<ServiceResponse[]> {
  const services = await prisma.service.findMany({
    where: {
      ...(teamId && { teamId }),
      isActive: true,
    },
    include: {
      team: { select: { name: true } },
      dependencies: {
        include: { dependsOn: { select: { id: true, name: true } } },
      },
    },
    orderBy: { name: "asc" },
  })

  return services.map(toServiceResponse)
}

export async function updateService(
  serviceId: string,
  input: ServiceUpdateInput
): Promise<ServiceResponse> {
  const data: Record<string, unknown> = {}

  if (input.name !== undefined) data.name = input.name
  if (input.description !== undefined) data.description = input.description
  if (input.repoUrl !== undefined) data.repoUrl = input.repoUrl
  if (input.techStack !== undefined) data.techStack = input.techStack
  if (input.deployTarget !== undefined) data.deployTarget = input.deployTarget
  if (input.teamId !== undefined) data.teamId = input.teamId

  const service = await prisma.service.update({
    where: { id: serviceId },
    data,
    include: {
      team: { select: { name: true } },
      dependencies: {
        include: { dependsOn: { select: { id: true, name: true } } },
      },
    },
  })

  return toServiceResponse(service)
}

export async function deleteService(serviceId: string): Promise<ServiceResponse> {
  const service = await prisma.service.update({
    where: { id: serviceId },
    data: { isActive: false },
    include: {
      team: { select: { name: true } },
      dependencies: {
        include: { dependsOn: { select: { id: true, name: true } } },
      },
    },
  })

  return toServiceResponse(service)
}

export async function addDependency(
  serviceId: string,
  dependsOnId: string
): Promise<{ id: string; serviceId: string; dependsOnId: string }> {
  if (serviceId === dependsOnId) {
    throw new Error("A service cannot depend on itself")
  }

  const dependency = await prisma.serviceDependency.create({
    data: {
      serviceId,
      dependsOnId,
    },
  })

  return dependency
}

export async function removeDependency(
  serviceId: string,
  dependsOnId: string
): Promise<void> {
  await prisma.serviceDependency.delete({
    where: {
      serviceId_dependsOnId: { serviceId, dependsOnId },
    },
  })
}

export async function getServiceDependencies(
  serviceId: string
): Promise<{ id: string; name: string }[]> {
  const deps = await prisma.serviceDependency.findMany({
    where: { serviceId },
    include: {
      dependsOn: { select: { id: true, name: true } },
    },
  })

  return deps.map((d) => ({ id: d.dependsOn.id, name: d.dependsOn.name }))
}

function toServiceResponse(service: {
  id: string
  name: string
  description: string | null
  repoUrl: string | null
  techStack: string[]
  deployTarget: string | null
  teamId: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  team: { name: string }
  dependencies: Array<{ dependsOn: { id: string; name: string } }>
}): ServiceResponse {
  return {
    id: service.id,
    name: service.name,
    description: service.description,
    repoUrl: service.repoUrl,
    techStack: service.techStack,
    deployTarget: service.deployTarget,
    teamId: service.teamId,
    teamName: service.team.name,
    isActive: service.isActive,
    dependencies: service.dependencies.map((d) => ({
      id: d.dependsOn.id,
      name: d.dependsOn.name,
    })),
    createdAt: service.createdAt,
    updatedAt: service.updatedAt,
  }
}
