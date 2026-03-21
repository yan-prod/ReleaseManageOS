import { describe, it, expect } from "vitest"
import { successResponse, errorResponse, paginatedResponse } from "../api-utils"

describe("api-utils", () => {
  describe("successResponse", () => {
    it("returns correct JSON with data and default 200 status", async () => {
      const data = { id: "1", name: "Test" }
      const response = successResponse(data)

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body).toEqual({
        success: true,
        data: { id: "1", name: "Test" },
      })
    })

    it("returns correct JSON with custom status code", async () => {
      const response = successResponse({ created: true }, 201)

      expect(response.status).toBe(201)
      const body = await response.json()
      expect(body.success).toBe(true)
      expect(body.data).toEqual({ created: true })
    })

    it("handles null data", async () => {
      const response = successResponse(null)

      const body = await response.json()
      expect(body).toEqual({ success: true, data: null })
    })

    it("handles array data", async () => {
      const response = successResponse([1, 2, 3])

      const body = await response.json()
      expect(body.data).toEqual([1, 2, 3])
    })
  })

  describe("errorResponse", () => {
    it("returns error JSON with message and status", async () => {
      const response = errorResponse("Something went wrong", 400)

      expect(response.status).toBe(400)
      const body = await response.json()
      expect(body).toEqual({
        success: false,
        error: {
          message: "Something went wrong",
        },
      })
    })

    it("includes error code when provided", async () => {
      const response = errorResponse("Not found", 404, "NOT_FOUND")

      expect(response.status).toBe(404)
      const body = await response.json()
      expect(body).toEqual({
        success: false,
        error: {
          message: "Not found",
          code: "NOT_FOUND",
        },
      })
    })

    it("omits code field when code is not provided", async () => {
      const response = errorResponse("Server error", 500)

      const body = await response.json()
      expect(body.error).not.toHaveProperty("code")
    })

    it("returns 401 for unauthorized errors", async () => {
      const response = errorResponse("Unauthorized", 401, "UNAUTHORIZED")

      expect(response.status).toBe(401)
      const body = await response.json()
      expect(body.success).toBe(false)
      expect(body.error.code).toBe("UNAUTHORIZED")
    })
  })

  describe("paginatedResponse", () => {
    it("includes pagination metadata", async () => {
      const items = [{ id: 1 }, { id: 2 }, { id: 3 }]
      const response = paginatedResponse(items, 25, 1, 10)

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body).toEqual({
        success: true,
        data: items,
        pagination: {
          total: 25,
          page: 1,
          pageSize: 10,
          totalPages: 3,
        },
      })
    })

    it("calculates totalPages correctly with exact division", async () => {
      const response = paginatedResponse([], 20, 1, 10)

      const body = await response.json()
      expect(body.pagination.totalPages).toBe(2)
    })

    it("calculates totalPages correctly with remainder", async () => {
      const response = paginatedResponse([], 21, 1, 10)

      const body = await response.json()
      expect(body.pagination.totalPages).toBe(3)
    })

    it("handles empty data array", async () => {
      const response = paginatedResponse([], 0, 1, 10)

      const body = await response.json()
      expect(body.success).toBe(true)
      expect(body.data).toEqual([])
      expect(body.pagination.total).toBe(0)
      expect(body.pagination.totalPages).toBe(0)
    })

    it("preserves page and pageSize values", async () => {
      const response = paginatedResponse([{ id: 1 }], 100, 5, 20)

      const body = await response.json()
      expect(body.pagination.page).toBe(5)
      expect(body.pagination.pageSize).toBe(20)
      expect(body.pagination.totalPages).toBe(5)
    })
  })
})
