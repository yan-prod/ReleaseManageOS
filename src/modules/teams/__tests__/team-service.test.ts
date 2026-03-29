import { describe, it, expect, vi, beforeEach } from "vitest"

vi.mock("@/lib/db", () => ({
  prisma: {
    team: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    teamMember: {
      create: vi.fn(),
      delete: vi.fn(),
      findMany: vi.fn(),
    },
  },
}))

import { prisma } from "@/lib/db"
import {
  createTeam,
  getTeam,
  listTeams,
  updateTeam,
  deleteTeam,
  addMember,
  removeMember,
  getTeamMembers,
  slugify,
} from "../services/team-service"

const mockPrisma = vi.mocked(prisma)

const mockTeam = {
  id: "team-1",
  name: "Platform Team",
  description: "Core platform engineering",
  slug: "platform-team",
  createdAt: new Date("2025-01-01"),
  updatedAt: new Date("2025-01-01"),
  _count: { members: 3, services: 2 },
}

const mockMember = {
  id: "member-1",
  teamId: "team-1",
  userId: "user-1",
  role: "MEMBER" as const,
  joinedAt: new Date("2025-01-01"),
  user: { name: "Jane Doe", email: "jane@example.com" },
}

describe("team-service", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("slugify", () => {
    it("converts name to lowercase slug", () => {
      expect(slugify("Platform Team")).toBe("platform-team")
    })

    it("handles special characters", () => {
      expect(slugify("My Team! (v2)")).toBe("my-team-v2")
    })

    it("collapses multiple dashes", () => {
      expect(slugify("team---name")).toBe("team-name")
    })

    it("trims leading/trailing dashes", () => {
      expect(slugify("-team-")).toBe("team")
    })

    it("handles underscores", () => {
      expect(slugify("my_team_name")).toBe("my-team-name")
    })
  })

  describe("createTeam", () => {
    it("creates a team with auto-generated slug", async () => {
      mockPrisma.team.create.mockResolvedValue(mockTeam)

      const result = await createTeam({
        name: "Platform Team",
        description: "Core platform engineering",
      })

      expect(mockPrisma.team.create).toHaveBeenCalledWith({
        data: {
          name: "Platform Team",
          description: "Core platform engineering",
          slug: "platform-team",
        },
        include: {
          _count: { select: { members: true, services: true } },
        },
      })
      expect(result.id).toBe("team-1")
      expect(result.slug).toBe("platform-team")
      expect(result.membersCount).toBe(3)
    })

    it("creates team with null description when not provided", async () => {
      mockPrisma.team.create.mockResolvedValue({
        ...mockTeam,
        description: null,
      })

      await createTeam({ name: "Simple Team" })

      expect(mockPrisma.team.create).toHaveBeenCalledWith({
        data: {
          name: "Simple Team",
          description: null,
          slug: "simple-team",
        },
        include: {
          _count: { select: { members: true, services: true } },
        },
      })
    })
  })

  describe("getTeam", () => {
    it("returns team by ID", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(mockTeam)

      const result = await getTeam("team-1")

      expect(mockPrisma.team.findUnique).toHaveBeenCalledWith({
        where: { id: "team-1" },
        include: {
          _count: { select: { members: true, services: true } },
        },
      })
      expect(result).not.toBeNull()
      expect(result!.id).toBe("team-1")
      expect(result!.membersCount).toBe(3)
      expect(result!.servicesCount).toBe(2)
    })

    it("returns null when team not found", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(null)

      const result = await getTeam("nonexistent")

      expect(result).toBeNull()
    })
  })

  describe("listTeams", () => {
    it("returns all teams sorted by name", async () => {
      mockPrisma.team.findMany.mockResolvedValue([mockTeam])

      const result = await listTeams()

      expect(mockPrisma.team.findMany).toHaveBeenCalledWith({
        include: {
          _count: { select: { members: true, services: true } },
        },
        orderBy: { name: "asc" },
      })
      expect(result).toHaveLength(1)
      expect(result[0].name).toBe("Platform Team")
    })

    it("returns empty array when no teams exist", async () => {
      mockPrisma.team.findMany.mockResolvedValue([])

      const result = await listTeams()

      expect(result).toEqual([])
    })
  })

  describe("updateTeam", () => {
    it("updates team name and regenerates slug", async () => {
      const updatedTeam = {
        ...mockTeam,
        name: "New Name",
        slug: "new-name",
      }
      mockPrisma.team.update.mockResolvedValue(updatedTeam)

      const result = await updateTeam("team-1", { name: "New Name" })

      expect(mockPrisma.team.update).toHaveBeenCalledWith({
        where: { id: "team-1" },
        data: { name: "New Name", slug: "new-name" },
        include: {
          _count: { select: { members: true, services: true } },
        },
      })
      expect(result.name).toBe("New Name")
      expect(result.slug).toBe("new-name")
    })

    it("updates description only", async () => {
      mockPrisma.team.update.mockResolvedValue({
        ...mockTeam,
        description: "Updated desc",
      })

      await updateTeam("team-1", { description: "Updated desc" })

      expect(mockPrisma.team.update).toHaveBeenCalledWith({
        where: { id: "team-1" },
        data: { description: "Updated desc" },
        include: {
          _count: { select: { members: true, services: true } },
        },
      })
    })
  })

  describe("deleteTeam", () => {
    it("deletes team by ID", async () => {
      mockPrisma.team.delete.mockResolvedValue(mockTeam as any)

      await deleteTeam("team-1")

      expect(mockPrisma.team.delete).toHaveBeenCalledWith({
        where: { id: "team-1" },
      })
    })
  })

  describe("addMember", () => {
    it("adds a member with default MEMBER role", async () => {
      mockPrisma.teamMember.create.mockResolvedValue(mockMember)

      const result = await addMember("team-1", "user-1")

      expect(mockPrisma.teamMember.create).toHaveBeenCalledWith({
        data: {
          teamId: "team-1",
          userId: "user-1",
          role: "MEMBER",
        },
        include: {
          user: { select: { name: true, email: true } },
        },
      })
      expect(result.userId).toBe("user-1")
      expect(result.role).toBe("MEMBER")
      expect(result.userName).toBe("Jane Doe")
    })

    it("adds a member with LEAD role", async () => {
      const leadMember = { ...mockMember, role: "LEAD" as const }
      mockPrisma.teamMember.create.mockResolvedValue(leadMember)

      const result = await addMember("team-1", "user-1", "LEAD")

      expect(mockPrisma.teamMember.create).toHaveBeenCalledWith({
        data: {
          teamId: "team-1",
          userId: "user-1",
          role: "LEAD",
        },
        include: {
          user: { select: { name: true, email: true } },
        },
      })
      expect(result.role).toBe("LEAD")
    })
  })

  describe("removeMember", () => {
    it("removes member by teamId and userId", async () => {
      mockPrisma.teamMember.delete.mockResolvedValue(mockMember as any)

      await removeMember("team-1", "user-1")

      expect(mockPrisma.teamMember.delete).toHaveBeenCalledWith({
        where: {
          teamId_userId: { teamId: "team-1", userId: "user-1" },
        },
      })
    })
  })

  describe("getTeamMembers", () => {
    it("returns all members for a team", async () => {
      mockPrisma.teamMember.findMany.mockResolvedValue([mockMember])

      const result = await getTeamMembers("team-1")

      expect(mockPrisma.teamMember.findMany).toHaveBeenCalledWith({
        where: { teamId: "team-1" },
        include: {
          user: { select: { name: true, email: true } },
        },
        orderBy: { joinedAt: "asc" },
      })
      expect(result).toHaveLength(1)
      expect(result[0].userName).toBe("Jane Doe")
      expect(result[0].userEmail).toBe("jane@example.com")
    })

    it("returns empty array when team has no members", async () => {
      mockPrisma.teamMember.findMany.mockResolvedValue([])

      const result = await getTeamMembers("team-empty")

      expect(result).toEqual([])
    })
  })
})
