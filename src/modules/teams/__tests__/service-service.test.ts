import { describe, it, expect, vi, beforeEach } from "vitest"

vi.mock("@/lib/db", () => ({
  prisma: {
    service: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
    },
    serviceDependency: {
      create: vi.fn(),
      delete: vi.fn(),
      findMany: vi.fn(),
    },
  },
}))

import { prisma } from "@/lib/db"
import {
  createService,
  getService,
  listServices,
  updateService,
  deleteService,
  addDependency,
  removeDependency,
  getServiceDependencies,
} from "../services/service-service"

const mockPrisma = vi.mocked(prisma)

const mockService = {
  id: "svc-1",
  name: "auth-service",
  description: "Authentication microservice",
  repoUrl: "https://github.com/org/auth-service",
  techStack: ["TypeScript", "Node.js"],
  deployTarget: "kubernetes",
  teamId: "team-1",
  isActive: true,
  createdAt: new Date("2025-01-01"),
  updatedAt: new Date("2025-01-01"),
  team: { name: "Platform Team" },
  dependencies: [],
}

describe("service-service", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("createService", () => {
    it("creates a service linked to a team", async () => {
      mockPrisma.service.create.mockResolvedValue(mockService)

      const result = await createService({
        name: "auth-service",
        description: "Authentication microservice",
        repoUrl: "https://github.com/org/auth-service",
        techStack: ["TypeScript", "Node.js"],
        deployTarget: "kubernetes",
        teamId: "team-1",
      })

      expect(mockPrisma.service.create).toHaveBeenCalledWith({
        data: {
          name: "auth-service",
          description: "Authentication microservice",
          repoUrl: "https://github.com/org/auth-service",
          techStack: ["TypeScript", "Node.js"],
          deployTarget: "kubernetes",
          teamId: "team-1",
        },
        include: {
          team: { select: { name: true } },
          dependencies: {
            include: { dependsOn: { select: { id: true, name: true } } },
          },
        },
      })
      expect(result.id).toBe("svc-1")
      expect(result.teamName).toBe("Platform Team")
    })

    it("defaults optional fields to null/empty", async () => {
      mockPrisma.service.create.mockResolvedValue({
        ...mockService,
        description: null,
        repoUrl: null,
        techStack: [],
        deployTarget: null,
      })

      await createService({
        name: "simple-service",
        teamId: "team-1",
      })

      expect(mockPrisma.service.create).toHaveBeenCalledWith({
        data: {
          name: "simple-service",
          description: null,
          repoUrl: null,
          techStack: [],
          deployTarget: null,
          teamId: "team-1",
        },
        include: expect.any(Object),
      })
    })
  })

  describe("getService", () => {
    it("returns service by ID", async () => {
      mockPrisma.service.findUnique.mockResolvedValue(mockService)

      const result = await getService("svc-1")

      expect(mockPrisma.service.findUnique).toHaveBeenCalledWith({
        where: { id: "svc-1" },
        include: {
          team: { select: { name: true } },
          dependencies: {
            include: { dependsOn: { select: { id: true, name: true } } },
          },
        },
      })
      expect(result).not.toBeNull()
      expect(result!.name).toBe("auth-service")
      expect(result!.teamName).toBe("Platform Team")
    })

    it("returns null when service not found", async () => {
      mockPrisma.service.findUnique.mockResolvedValue(null)

      const result = await getService("nonexistent")

      expect(result).toBeNull()
    })
  })

  describe("listServices", () => {
    it("returns all active services", async () => {
      mockPrisma.service.findMany.mockResolvedValue([mockService])

      const result = await listServices()

      expect(mockPrisma.service.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        include: {
          team: { select: { name: true } },
          dependencies: {
            include: { dependsOn: { select: { id: true, name: true } } },
          },
        },
        orderBy: { name: "asc" },
      })
      expect(result).toHaveLength(1)
    })

    it("filters by teamId when provided", async () => {
      mockPrisma.service.findMany.mockResolvedValue([mockService])

      await listServices("team-1")

      expect(mockPrisma.service.findMany).toHaveBeenCalledWith({
        where: { teamId: "team-1", isActive: true },
        include: expect.any(Object),
        orderBy: { name: "asc" },
      })
    })

    it("returns empty array when no services found", async () => {
      mockPrisma.service.findMany.mockResolvedValue([])

      const result = await listServices()

      expect(result).toEqual([])
    })
  })

  describe("updateService", () => {
    it("updates service fields", async () => {
      const updated = { ...mockService, name: "new-name" }
      mockPrisma.service.update.mockResolvedValue(updated)

      const result = await updateService("svc-1", { name: "new-name" })

      expect(mockPrisma.service.update).toHaveBeenCalledWith({
        where: { id: "svc-1" },
        data: { name: "new-name" },
        include: {
          team: { select: { name: true } },
          dependencies: {
            include: { dependsOn: { select: { id: true, name: true } } },
          },
        },
      })
      expect(result.name).toBe("new-name")
    })

    it("does not include undefined fields", async () => {
      mockPrisma.service.update.mockResolvedValue(mockService)

      await updateService("svc-1", { description: "new desc" })

      const callData = mockPrisma.service.update.mock.calls[0][0].data
      expect(callData).toEqual({ description: "new desc" })
      expect(callData).not.toHaveProperty("name")
    })
  })

  describe("deleteService", () => {
    it("soft deletes by setting isActive to false", async () => {
      mockPrisma.service.update.mockResolvedValue({
        ...mockService,
        isActive: false,
      })

      const result = await deleteService("svc-1")

      expect(mockPrisma.service.update).toHaveBeenCalledWith({
        where: { id: "svc-1" },
        data: { isActive: false },
        include: {
          team: { select: { name: true } },
          dependencies: {
            include: { dependsOn: { select: { id: true, name: true } } },
          },
        },
      })
      expect(result.isActive).toBe(false)
    })
  })

  describe("addDependency", () => {
    it("creates a service dependency", async () => {
      const dep = {
        id: "dep-1",
        serviceId: "svc-1",
        dependsOnId: "svc-2",
      }
      mockPrisma.serviceDependency.create.mockResolvedValue(dep)

      const result = await addDependency("svc-1", "svc-2")

      expect(mockPrisma.serviceDependency.create).toHaveBeenCalledWith({
        data: {
          serviceId: "svc-1",
          dependsOnId: "svc-2",
        },
      })
      expect(result.serviceId).toBe("svc-1")
      expect(result.dependsOnId).toBe("svc-2")
    })

    it("throws error when service depends on itself", async () => {
      await expect(addDependency("svc-1", "svc-1")).rejects.toThrow(
        "A service cannot depend on itself"
      )
    })
  })

  describe("removeDependency", () => {
    it("removes a service dependency", async () => {
      mockPrisma.serviceDependency.delete.mockResolvedValue({
        id: "dep-1",
        serviceId: "svc-1",
        dependsOnId: "svc-2",
      })

      await removeDependency("svc-1", "svc-2")

      expect(mockPrisma.serviceDependency.delete).toHaveBeenCalledWith({
        where: {
          serviceId_dependsOnId: { serviceId: "svc-1", dependsOnId: "svc-2" },
        },
      })
    })
  })

  describe("getServiceDependencies", () => {
    it("returns all dependencies for a service", async () => {
      mockPrisma.serviceDependency.findMany.mockResolvedValue([
        {
          id: "dep-1",
          serviceId: "svc-1",
          dependsOnId: "svc-2",
          dependsOn: { id: "svc-2", name: "user-service" },
        },
      ] as any)

      const result = await getServiceDependencies("svc-1")

      expect(mockPrisma.serviceDependency.findMany).toHaveBeenCalledWith({
        where: { serviceId: "svc-1" },
        include: {
          dependsOn: { select: { id: true, name: true } },
        },
      })
      expect(result).toHaveLength(1)
      expect(result[0].id).toBe("svc-2")
      expect(result[0].name).toBe("user-service")
    })

    it("returns empty array when no dependencies", async () => {
      mockPrisma.serviceDependency.findMany.mockResolvedValue([])

      const result = await getServiceDependencies("svc-no-deps")

      expect(result).toEqual([])
    })
  })
})
