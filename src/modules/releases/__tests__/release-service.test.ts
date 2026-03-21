import { describe, it, expect, vi, beforeEach } from "vitest"
import type { ReleaseStatus, ReleaseType } from "@prisma/client"

// ---------------------------------------------------------------------------
// Mock Prisma — vi.hoisted ensures the variable is available to hoisted mocks
// ---------------------------------------------------------------------------
const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    release: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    releaseTeam: {
      create: vi.fn(),
      delete: vi.fn(),
    },
    releaseService: {
      create: vi.fn(),
      delete: vi.fn(),
    },
    releaseItem: {
      create: vi.fn(),
      delete: vi.fn(),
      findMany: vi.fn(),
    },
  },
}))

vi.mock("@/lib/db", () => ({
  prisma: mockPrisma,
}))

// ---------------------------------------------------------------------------
// Mock state machine
// ---------------------------------------------------------------------------
vi.mock("../services/release-state-machine", () => ({
  validateTransition: vi.fn(),
  getNextStatuses: vi.fn(),
}))

import {
  createRelease,
  getRelease,
  listReleases,
  updateRelease,
  transitionStatus,
  deleteRelease,
  addTeam,
  removeTeam,
  addService,
  removeService,
  addItem,
  removeItem,
  listItems,
} from "../services/release-service"
import { validateTransition } from "../services/release-state-machine"

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const now = new Date("2026-03-21T00:00:00Z")

function makeDbRelease(overrides: Record<string, unknown> = {}) {
  return {
    id: "rel-1",
    name: "Release 1.0",
    version: "1.0.0",
    description: "Test release",
    type: "MAJOR" as ReleaseType,
    status: "DRAFT" as ReleaseStatus,
    targetDate: now,
    actualDate: null,
    createdById: "user-1",
    createdBy: { id: "user-1", name: "Alice", email: "alice@test.com" },
    updatedBy: null,
    releaseTeams: [],
    releaseServices: [],
    releaseItems: [],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

function makeDbListRelease(overrides: Record<string, unknown> = {}) {
  return {
    id: "rel-1",
    name: "Release 1.0",
    version: "1.0.0",
    type: "MAJOR" as ReleaseType,
    status: "DRAFT" as ReleaseStatus,
    targetDate: now,
    createdBy: { id: "user-1", name: "Alice" },
    _count: { releaseTeams: 2, releaseServices: 3 },
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe("release-service", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // =========================================================================
  // createRelease
  // =========================================================================
  describe("createRelease", () => {
    it("creates with correct data and returns formatted response", async () => {
      const dbRelease = makeDbRelease()
      mockPrisma.release.create.mockResolvedValue(dbRelease)

      const result = await createRelease(
        { name: "Release 1.0", version: "1.0.0", type: "MAJOR" },
        "user-1"
      )

      expect(mockPrisma.release.create).toHaveBeenCalledOnce()
      const callArg = mockPrisma.release.create.mock.calls[0][0]
      expect(callArg.data.name).toBe("Release 1.0")
      expect(callArg.data.version).toBe("1.0.0")
      expect(callArg.data.type).toBe("MAJOR")
      expect(callArg.data.createdById).toBe("user-1")

      expect(result).toMatchObject({
        id: "rel-1",
        name: "Release 1.0",
        version: "1.0.0",
        status: "DRAFT",
        teams: [],
        services: [],
        items: [],
      })
    })

    it("handles optional teamIds", async () => {
      const dbRelease = makeDbRelease({
        releaseTeams: [
          { id: "rt-1", team: { id: "team-1", name: "Frontend" } },
        ],
      })
      mockPrisma.release.create.mockResolvedValue(dbRelease)

      await createRelease(
        {
          name: "R1",
          version: "1.0.0",
          type: "MAJOR",
          teamIds: ["team-1"],
        },
        "user-1"
      )

      const callArg = mockPrisma.release.create.mock.calls[0][0]
      expect(callArg.data.releaseTeams).toEqual({
        create: [{ teamId: "team-1" }],
      })
    })

    it("handles optional serviceIds", async () => {
      const dbRelease = makeDbRelease({
        releaseServices: [
          { id: "rs-1", service: { id: "svc-1", name: "API" } },
        ],
      })
      mockPrisma.release.create.mockResolvedValue(dbRelease)

      await createRelease(
        {
          name: "R1",
          version: "1.0.0",
          type: "MAJOR",
          serviceIds: ["svc-1"],
        },
        "user-1"
      )

      const callArg = mockPrisma.release.create.mock.calls[0][0]
      expect(callArg.data.releaseServices).toEqual({
        create: [{ serviceId: "svc-1" }],
      })
    })

    it("does not create releaseTeams or releaseServices when arrays are empty", async () => {
      mockPrisma.release.create.mockResolvedValue(makeDbRelease())

      await createRelease(
        {
          name: "R1",
          version: "1.0.0",
          type: "MAJOR",
          teamIds: [],
          serviceIds: [],
        },
        "user-1"
      )

      const callArg = mockPrisma.release.create.mock.calls[0][0]
      expect(callArg.data.releaseTeams).toBeUndefined()
      expect(callArg.data.releaseServices).toBeUndefined()
    })
  })

  // =========================================================================
  // getRelease
  // =========================================================================
  describe("getRelease", () => {
    it("returns formatted release when found", async () => {
      mockPrisma.release.findUnique.mockResolvedValue(makeDbRelease())

      const result = await getRelease("rel-1")

      expect(result).not.toBeNull()
      expect(result!.id).toBe("rel-1")
      expect(result!.teams).toEqual([])
      expect(result!.services).toEqual([])
      expect(result!.items).toEqual([])
    })

    it("returns null when not found", async () => {
      mockPrisma.release.findUnique.mockResolvedValue(null)

      const result = await getRelease("nonexistent")

      expect(result).toBeNull()
    })
  })

  // =========================================================================
  // listReleases
  // =========================================================================
  describe("listReleases", () => {
    it("returns list items with counts", async () => {
      mockPrisma.release.findMany.mockResolvedValue([makeDbListRelease()])

      const result = await listReleases()

      expect(result).toHaveLength(1)
      expect(result[0]).toMatchObject({
        id: "rel-1",
        teamsCount: 2,
        servicesCount: 3,
      })
    })

    it("applies status filter", async () => {
      mockPrisma.release.findMany.mockResolvedValue([])

      await listReleases({ status: "PLANNING" })

      const callArg = mockPrisma.release.findMany.mock.calls[0][0]
      expect(callArg.where.status).toBe("PLANNING")
    })

    it("applies type filter", async () => {
      mockPrisma.release.findMany.mockResolvedValue([])

      await listReleases({ type: "HOTFIX" })

      const callArg = mockPrisma.release.findMany.mock.calls[0][0]
      expect(callArg.where.type).toBe("HOTFIX")
    })

    it("applies teamId filter", async () => {
      mockPrisma.release.findMany.mockResolvedValue([])

      await listReleases({ teamId: "team-1" })

      const callArg = mockPrisma.release.findMany.mock.calls[0][0]
      expect(callArg.where.releaseTeams).toEqual({
        some: { teamId: "team-1" },
      })
    })

    it("applies serviceId filter", async () => {
      mockPrisma.release.findMany.mockResolvedValue([])

      await listReleases({ serviceId: "svc-1" })

      const callArg = mockPrisma.release.findMany.mock.calls[0][0]
      expect(callArg.where.releaseServices).toEqual({
        some: { serviceId: "svc-1" },
      })
    })

    it("applies search filter across name, version, and description", async () => {
      mockPrisma.release.findMany.mockResolvedValue([])

      await listReleases({ search: "foo" })

      const callArg = mockPrisma.release.findMany.mock.calls[0][0]
      expect(callArg.where.OR).toEqual([
        { name: { contains: "foo", mode: "insensitive" } },
        { version: { contains: "foo", mode: "insensitive" } },
        { description: { contains: "foo", mode: "insensitive" } },
      ])
    })

    it("returns empty array when no releases match", async () => {
      mockPrisma.release.findMany.mockResolvedValue([])

      const result = await listReleases({ status: "DEPLOYED" })

      expect(result).toEqual([])
    })
  })

  // =========================================================================
  // updateRelease
  // =========================================================================
  describe("updateRelease", () => {
    it("updates fields and sets updatedBy", async () => {
      const updated = makeDbRelease({
        name: "Updated",
        updatedBy: { id: "user-2", name: "Bob", email: "bob@test.com" },
      })
      mockPrisma.release.update.mockResolvedValue(updated)

      const result = await updateRelease(
        "rel-1",
        { name: "Updated" },
        "user-2"
      )

      const callArg = mockPrisma.release.update.mock.calls[0][0]
      expect(callArg.where.id).toBe("rel-1")
      expect(callArg.data.name).toBe("Updated")
      expect(callArg.data.updatedBy).toEqual({ connect: { id: "user-2" } })
      expect(result.name).toBe("Updated")
    })

    it("handles targetDate update with null", async () => {
      mockPrisma.release.update.mockResolvedValue(
        makeDbRelease({ targetDate: null })
      )

      await updateRelease("rel-1", { targetDate: null }, "user-2")

      const callArg = mockPrisma.release.update.mock.calls[0][0]
      expect(callArg.data.targetDate).toBeNull()
    })
  })

  // =========================================================================
  // transitionStatus
  // =========================================================================
  describe("transitionStatus", () => {
    it("validates transition and updates status", async () => {
      mockPrisma.release.findUnique.mockResolvedValue({
        status: "DRAFT",
        type: "MAJOR",
      })
      mockPrisma.release.update.mockResolvedValue(
        makeDbRelease({ status: "PLANNING" })
      )

      const result = await transitionStatus("rel-1", "PLANNING", "user-1")

      expect(validateTransition).toHaveBeenCalledWith(
        "DRAFT",
        "PLANNING",
        "MAJOR"
      )
      expect(result.status).toBe("PLANNING")
    })

    it("sets actualDate when status is DEPLOYED", async () => {
      mockPrisma.release.findUnique.mockResolvedValue({
        status: "DEPLOYING",
        type: "MAJOR",
      })
      mockPrisma.release.update.mockResolvedValue(
        makeDbRelease({ status: "DEPLOYED", actualDate: now })
      )

      await transitionStatus("rel-1", "DEPLOYED", "user-1")

      const callArg = mockPrisma.release.update.mock.calls[0][0]
      expect(callArg.data.actualDate).toBeInstanceOf(Date)
    })

    it("does not set actualDate for non-DEPLOYED transitions", async () => {
      mockPrisma.release.findUnique.mockResolvedValue({
        status: "DRAFT",
        type: "MAJOR",
      })
      mockPrisma.release.update.mockResolvedValue(
        makeDbRelease({ status: "PLANNING" })
      )

      await transitionStatus("rel-1", "PLANNING", "user-1")

      const callArg = mockPrisma.release.update.mock.calls[0][0]
      expect(callArg.data.actualDate).toBeUndefined()
    })

    it("throws on invalid transition (validateTransition throws)", async () => {
      mockPrisma.release.findUnique.mockResolvedValue({
        status: "DRAFT",
        type: "MAJOR",
      })
      vi.mocked(validateTransition).mockImplementation(() => {
        throw new Error(
          "Invalid status transition from DRAFT to DEPLOYED."
        )
      })

      await expect(
        transitionStatus("rel-1", "DEPLOYED", "user-1")
      ).rejects.toThrow("Invalid status transition from DRAFT to DEPLOYED.")
    })

    it("throws when release is not found", async () => {
      mockPrisma.release.findUnique.mockResolvedValue(null)

      await expect(
        transitionStatus("nonexistent", "PLANNING", "user-1")
      ).rejects.toThrow("Release not found.")
    })
  })

  // =========================================================================
  // deleteRelease
  // =========================================================================
  describe("deleteRelease", () => {
    it("deletes DRAFT releases", async () => {
      mockPrisma.release.findUnique.mockResolvedValue({ status: "DRAFT" })
      mockPrisma.release.delete.mockResolvedValue(undefined)

      await expect(deleteRelease("rel-1")).resolves.toBeUndefined()
      expect(mockPrisma.release.delete).toHaveBeenCalledWith({
        where: { id: "rel-1" },
      })
    })

    it("deletes CANCELLED releases", async () => {
      mockPrisma.release.findUnique.mockResolvedValue({ status: "CANCELLED" })
      mockPrisma.release.delete.mockResolvedValue(undefined)

      await expect(deleteRelease("rel-1")).resolves.toBeUndefined()
      expect(mockPrisma.release.delete).toHaveBeenCalledWith({
        where: { id: "rel-1" },
      })
    })

    it("throws for non-DRAFT/CANCELLED releases", async () => {
      mockPrisma.release.findUnique.mockResolvedValue({
        status: "IN_DEVELOPMENT",
      })

      await expect(deleteRelease("rel-1")).rejects.toThrow(
        "Only releases in DRAFT or CANCELLED status can be deleted."
      )
      expect(mockPrisma.release.delete).not.toHaveBeenCalled()
    })

    it("throws when release is not found", async () => {
      mockPrisma.release.findUnique.mockResolvedValue(null)

      await expect(deleteRelease("nonexistent")).rejects.toThrow(
        "Release not found."
      )
    })
  })

  // =========================================================================
  // addTeam / removeTeam
  // =========================================================================
  describe("addTeam", () => {
    it("creates a releaseTeam entry and returns the updated release", async () => {
      const dbRelease = makeDbRelease({
        releaseTeams: [
          { id: "rt-1", team: { id: "team-1", name: "Frontend" } },
        ],
      })
      mockPrisma.releaseTeam.create.mockResolvedValue(undefined)
      mockPrisma.release.findUnique.mockResolvedValue(dbRelease)

      const result = await addTeam("rel-1", "team-1")

      expect(mockPrisma.releaseTeam.create).toHaveBeenCalledWith({
        data: { releaseId: "rel-1", teamId: "team-1" },
      })
      expect(result.teams).toHaveLength(1)
      expect(result.teams[0]).toMatchObject({
        teamId: "team-1",
        name: "Frontend",
      })
    })
  })

  describe("removeTeam", () => {
    it("deletes the releaseTeam entry", async () => {
      mockPrisma.releaseTeam.delete.mockResolvedValue(undefined)

      await removeTeam("rel-1", "team-1")

      expect(mockPrisma.releaseTeam.delete).toHaveBeenCalledWith({
        where: {
          releaseId_teamId: { releaseId: "rel-1", teamId: "team-1" },
        },
      })
    })
  })

  // =========================================================================
  // addService / removeService
  // =========================================================================
  describe("addService", () => {
    it("creates a releaseService entry and returns the updated release", async () => {
      const dbRelease = makeDbRelease({
        releaseServices: [
          { id: "rs-1", service: { id: "svc-1", name: "API Gateway" } },
        ],
      })
      mockPrisma.releaseService.create.mockResolvedValue(undefined)
      mockPrisma.release.findUnique.mockResolvedValue(dbRelease)

      const result = await addService("rel-1", "svc-1")

      expect(mockPrisma.releaseService.create).toHaveBeenCalledWith({
        data: { releaseId: "rel-1", serviceId: "svc-1" },
      })
      expect(result.services).toHaveLength(1)
      expect(result.services[0]).toMatchObject({
        serviceId: "svc-1",
        name: "API Gateway",
      })
    })
  })

  describe("removeService", () => {
    it("deletes the releaseService entry", async () => {
      mockPrisma.releaseService.delete.mockResolvedValue(undefined)

      await removeService("rel-1", "svc-1")

      expect(mockPrisma.releaseService.delete).toHaveBeenCalledWith({
        where: {
          releaseId_serviceId: { releaseId: "rel-1", serviceId: "svc-1" },
        },
      })
    })
  })

  // =========================================================================
  // addItem / removeItem / listItems
  // =========================================================================
  describe("addItem", () => {
    it("creates a release item and returns formatted response", async () => {
      const dbItem = {
        id: "item-1",
        releaseId: "rel-1",
        source: "JIRA",
        externalId: "PROJ-123",
        title: "Fix bug",
        status: "Done",
        url: "https://jira.example.com/PROJ-123",
        createdAt: now,
      }
      mockPrisma.releaseItem.create.mockResolvedValue(dbItem)

      const result = await addItem("rel-1", {
        source: "JIRA",
        externalId: "PROJ-123",
        title: "Fix bug",
        status: "Done",
        url: "https://jira.example.com/PROJ-123",
      })

      expect(mockPrisma.releaseItem.create).toHaveBeenCalledWith({
        data: {
          releaseId: "rel-1",
          source: "JIRA",
          externalId: "PROJ-123",
          title: "Fix bug",
          status: "Done",
          url: "https://jira.example.com/PROJ-123",
        },
      })
      expect(result).toMatchObject({
        id: "item-1",
        source: "JIRA",
        externalId: "PROJ-123",
        title: "Fix bug",
      })
    })

    it("handles optional fields as null", async () => {
      const dbItem = {
        id: "item-2",
        releaseId: "rel-1",
        source: "GITHUB",
        externalId: "PR-42",
        title: null,
        status: null,
        url: null,
        createdAt: now,
      }
      mockPrisma.releaseItem.create.mockResolvedValue(dbItem)

      await addItem("rel-1", {
        source: "GITHUB",
        externalId: "PR-42",
      })

      const callArg = mockPrisma.releaseItem.create.mock.calls[0][0]
      expect(callArg.data.title).toBeNull()
      expect(callArg.data.status).toBeNull()
      expect(callArg.data.url).toBeNull()
    })
  })

  describe("removeItem", () => {
    it("deletes the release item", async () => {
      mockPrisma.releaseItem.delete.mockResolvedValue(undefined)

      await removeItem("rel-1", "item-1")

      expect(mockPrisma.releaseItem.delete).toHaveBeenCalledWith({
        where: { id: "item-1", releaseId: "rel-1" },
      })
    })
  })

  describe("listItems", () => {
    it("returns formatted items ordered by createdAt desc", async () => {
      const items = [
        {
          id: "item-2",
          source: "GITHUB",
          externalId: "PR-99",
          title: "New feature",
          status: "merged",
          url: "https://github.com/pr/99",
          createdAt: new Date("2026-03-21T02:00:00Z"),
        },
        {
          id: "item-1",
          source: "JIRA",
          externalId: "PROJ-1",
          title: "Task",
          status: "Done",
          url: null,
          createdAt: new Date("2026-03-21T01:00:00Z"),
        },
      ]
      mockPrisma.releaseItem.findMany.mockResolvedValue(items)

      const result = await listItems("rel-1")

      expect(mockPrisma.releaseItem.findMany).toHaveBeenCalledWith({
        where: { releaseId: "rel-1" },
        orderBy: { createdAt: "desc" },
      })
      expect(result).toHaveLength(2)
      expect(result[0].id).toBe("item-2")
      expect(result[1].id).toBe("item-1")
    })
  })
})
