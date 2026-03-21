import { describe, it, expect } from "vitest"
import {
  canTransition,
  getNextStatuses,
  validateTransition,
} from "../services/release-state-machine"
import type { ReleaseStatus } from "@prisma/client"

describe("release-state-machine", () => {
  // ---------------------------------------------------------------------------
  // canTransition — standard transitions
  // ---------------------------------------------------------------------------
  describe("canTransition (standard)", () => {
    const validStandard: [ReleaseStatus, ReleaseStatus][] = [
      ["DRAFT", "PLANNING"],
      ["PLANNING", "IN_DEVELOPMENT"],
      ["IN_DEVELOPMENT", "CODE_FREEZE"],
      ["CODE_FREEZE", "TESTING"],
      ["TESTING", "STAGING"],
      ["STAGING", "READY"],
      ["READY", "DEPLOYING"],
      ["DEPLOYING", "DEPLOYED"],
    ]

    it.each(validStandard)(
      "returns true for %s -> %s",
      (from, to) => {
        expect(canTransition(from, to)).toBe(true)
      }
    )

    const invalidStandard: [ReleaseStatus, ReleaseStatus][] = [
      ["DRAFT", "DEPLOYED"],
      ["TESTING", "DRAFT"],
      ["PLANNING", "DEPLOYED"],
      ["IN_DEVELOPMENT", "READY"],
      ["STAGING", "DRAFT"],
      ["DEPLOYING", "PLANNING"],
    ]

    it.each(invalidStandard)(
      "returns false for invalid %s -> %s",
      (from, to) => {
        expect(canTransition(from, to)).toBe(false)
      }
    )
  })

  // ---------------------------------------------------------------------------
  // DEPLOYED can only go to ROLLED_BACK
  // ---------------------------------------------------------------------------
  describe("DEPLOYED transitions", () => {
    it("DEPLOYED can transition to ROLLED_BACK", () => {
      expect(canTransition("DEPLOYED", "ROLLED_BACK")).toBe(true)
    })

    const nonRolledBack: ReleaseStatus[] = [
      "DRAFT",
      "PLANNING",
      "IN_DEVELOPMENT",
      "CODE_FREEZE",
      "TESTING",
      "STAGING",
      "READY",
      "DEPLOYING",
      "DEPLOYED",
      "CANCELLED",
    ]

    it.each(nonRolledBack)(
      "DEPLOYED cannot transition to %s",
      (to) => {
        expect(canTransition("DEPLOYED", to)).toBe(false)
      }
    )
  })

  // ---------------------------------------------------------------------------
  // Terminal states: ROLLED_BACK and CANCELLED
  // ---------------------------------------------------------------------------
  describe("terminal states", () => {
    const allStatuses: ReleaseStatus[] = [
      "DRAFT",
      "PLANNING",
      "IN_DEVELOPMENT",
      "CODE_FREEZE",
      "TESTING",
      "STAGING",
      "READY",
      "DEPLOYING",
      "DEPLOYED",
      "ROLLED_BACK",
      "CANCELLED",
    ]

    it.each(allStatuses)(
      "ROLLED_BACK cannot transition to %s",
      (to) => {
        expect(canTransition("ROLLED_BACK", to)).toBe(false)
      }
    )

    it.each(allStatuses)(
      "CANCELLED cannot transition to %s",
      (to) => {
        expect(canTransition("CANCELLED", to)).toBe(false)
      }
    )
  })

  // ---------------------------------------------------------------------------
  // Any non-terminal state can be CANCELLED
  // ---------------------------------------------------------------------------
  describe("cancellation", () => {
    const cancellable: ReleaseStatus[] = [
      "DRAFT",
      "PLANNING",
      "IN_DEVELOPMENT",
      "CODE_FREEZE",
      "TESTING",
      "STAGING",
      "READY",
      "DEPLOYING",
    ]

    it.each(cancellable)(
      "%s can transition to CANCELLED",
      (from) => {
        expect(canTransition(from, "CANCELLED")).toBe(true)
      }
    )

    it("DEPLOYED cannot be CANCELLED", () => {
      expect(canTransition("DEPLOYED", "CANCELLED")).toBe(false)
    })
  })

  // ---------------------------------------------------------------------------
  // canTransition — hotfix transitions
  // ---------------------------------------------------------------------------
  describe("canTransition (HOTFIX)", () => {
    it("DRAFT can go directly to IN_DEVELOPMENT (skips PLANNING)", () => {
      expect(canTransition("DRAFT", "IN_DEVELOPMENT", "HOTFIX")).toBe(true)
    })

    it("DRAFT cannot go to PLANNING for HOTFIX", () => {
      expect(canTransition("DRAFT", "PLANNING", "HOTFIX")).toBe(false)
    })

    it("IN_DEVELOPMENT can go directly to TESTING (skips CODE_FREEZE)", () => {
      expect(canTransition("IN_DEVELOPMENT", "TESTING", "HOTFIX")).toBe(true)
    })

    it("IN_DEVELOPMENT cannot go to CODE_FREEZE for HOTFIX", () => {
      expect(canTransition("IN_DEVELOPMENT", "CODE_FREEZE", "HOTFIX")).toBe(
        false
      )
    })

    it("TESTING can go directly to READY (skips STAGING)", () => {
      expect(canTransition("TESTING", "READY", "HOTFIX")).toBe(true)
    })

    it("TESTING cannot go to STAGING for HOTFIX", () => {
      expect(canTransition("TESTING", "STAGING", "HOTFIX")).toBe(false)
    })
  })

  // ---------------------------------------------------------------------------
  // getNextStatuses — standard
  // ---------------------------------------------------------------------------
  describe("getNextStatuses (standard)", () => {
    it("returns [PLANNING, CANCELLED] for DRAFT", () => {
      expect(getNextStatuses("DRAFT")).toEqual(["PLANNING", "CANCELLED"])
    })

    it("returns [IN_DEVELOPMENT, CANCELLED] for PLANNING", () => {
      expect(getNextStatuses("PLANNING")).toEqual([
        "IN_DEVELOPMENT",
        "CANCELLED",
      ])
    })

    it("returns [CODE_FREEZE, CANCELLED] for IN_DEVELOPMENT", () => {
      expect(getNextStatuses("IN_DEVELOPMENT")).toEqual([
        "CODE_FREEZE",
        "CANCELLED",
      ])
    })

    it("returns [TESTING, CANCELLED] for CODE_FREEZE", () => {
      expect(getNextStatuses("CODE_FREEZE")).toEqual(["TESTING", "CANCELLED"])
    })

    it("returns [STAGING, CANCELLED] for TESTING", () => {
      expect(getNextStatuses("TESTING")).toEqual(["STAGING", "CANCELLED"])
    })

    it("returns [READY, CANCELLED] for STAGING", () => {
      expect(getNextStatuses("STAGING")).toEqual(["READY", "CANCELLED"])
    })

    it("returns [DEPLOYING, CANCELLED] for READY", () => {
      expect(getNextStatuses("READY")).toEqual(["DEPLOYING", "CANCELLED"])
    })

    it("returns [DEPLOYED, CANCELLED] for DEPLOYING", () => {
      expect(getNextStatuses("DEPLOYING")).toEqual(["DEPLOYED", "CANCELLED"])
    })

    it("returns [ROLLED_BACK] for DEPLOYED", () => {
      expect(getNextStatuses("DEPLOYED")).toEqual(["ROLLED_BACK"])
    })

    it("returns empty array for ROLLED_BACK", () => {
      expect(getNextStatuses("ROLLED_BACK")).toEqual([])
    })

    it("returns empty array for CANCELLED", () => {
      expect(getNextStatuses("CANCELLED")).toEqual([])
    })
  })

  // ---------------------------------------------------------------------------
  // getNextStatuses — hotfix
  // ---------------------------------------------------------------------------
  describe("getNextStatuses (HOTFIX)", () => {
    it("returns [IN_DEVELOPMENT, CANCELLED] for DRAFT", () => {
      expect(getNextStatuses("DRAFT", "HOTFIX")).toEqual([
        "IN_DEVELOPMENT",
        "CANCELLED",
      ])
    })

    it("returns [TESTING, CANCELLED] for IN_DEVELOPMENT", () => {
      expect(getNextStatuses("IN_DEVELOPMENT", "HOTFIX")).toEqual([
        "TESTING",
        "CANCELLED",
      ])
    })

    it("returns [READY, CANCELLED] for TESTING", () => {
      expect(getNextStatuses("TESTING", "HOTFIX")).toEqual([
        "READY",
        "CANCELLED",
      ])
    })

    it("returns [ROLLED_BACK] for DEPLOYED (same as standard)", () => {
      expect(getNextStatuses("DEPLOYED", "HOTFIX")).toEqual(["ROLLED_BACK"])
    })
  })

  // ---------------------------------------------------------------------------
  // validateTransition
  // ---------------------------------------------------------------------------
  describe("validateTransition", () => {
    it("does not throw on valid standard transition", () => {
      expect(() =>
        validateTransition("DRAFT", "PLANNING")
      ).not.toThrow()
    })

    it("does not throw on valid hotfix transition", () => {
      expect(() =>
        validateTransition("DRAFT", "IN_DEVELOPMENT", "HOTFIX")
      ).not.toThrow()
    })

    it("throws on invalid standard transition with descriptive message", () => {
      expect(() => validateTransition("DRAFT", "DEPLOYED")).toThrow(
        "Invalid status transition from DRAFT to DEPLOYED."
      )
    })

    it("throws on invalid hotfix transition with release type in message", () => {
      expect(() =>
        validateTransition("DRAFT", "PLANNING", "HOTFIX")
      ).toThrow(
        "Invalid status transition from DRAFT to PLANNING for HOTFIX release."
      )
    })

    it("throws on transition from terminal state", () => {
      expect(() => validateTransition("CANCELLED", "DRAFT")).toThrow(
        "Invalid status transition from CANCELLED to DRAFT."
      )
    })
  })
})
