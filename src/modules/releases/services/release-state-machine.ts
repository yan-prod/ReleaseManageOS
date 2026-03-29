import type { ReleaseStatus, ReleaseType } from "@prisma/client"

/**
 * Standard release lifecycle transitions.
 * Each key maps to an array of valid next statuses.
 */
const STANDARD_TRANSITIONS: Record<ReleaseStatus, ReleaseStatus[]> = {
  DRAFT: ["PLANNING", "CANCELLED"],
  PLANNING: ["IN_DEVELOPMENT", "CANCELLED"],
  IN_DEVELOPMENT: ["CODE_FREEZE", "CANCELLED"],
  CODE_FREEZE: ["TESTING", "CANCELLED"],
  TESTING: ["STAGING", "CANCELLED"],
  STAGING: ["READY", "CANCELLED"],
  READY: ["DEPLOYING", "CANCELLED"],
  DEPLOYING: ["DEPLOYED", "CANCELLED"],
  DEPLOYED: ["ROLLED_BACK"],
  ROLLED_BACK: [],
  CANCELLED: [],
}

/**
 * Hotfix releases can skip certain stages for faster delivery.
 */
const HOTFIX_TRANSITIONS: Record<ReleaseStatus, ReleaseStatus[]> = {
  DRAFT: ["IN_DEVELOPMENT", "CANCELLED"],
  PLANNING: ["IN_DEVELOPMENT", "CANCELLED"],
  IN_DEVELOPMENT: ["TESTING", "CANCELLED"],
  CODE_FREEZE: ["TESTING", "CANCELLED"],
  TESTING: ["READY", "CANCELLED"],
  STAGING: ["READY", "CANCELLED"],
  READY: ["DEPLOYING", "CANCELLED"],
  DEPLOYING: ["DEPLOYED", "CANCELLED"],
  DEPLOYED: ["ROLLED_BACK"],
  ROLLED_BACK: [],
  CANCELLED: [],
}

function getTransitionMap(
  releaseType?: ReleaseType
): Record<ReleaseStatus, ReleaseStatus[]> {
  return releaseType === "HOTFIX" ? HOTFIX_TRANSITIONS : STANDARD_TRANSITIONS
}

/**
 * Check if a status transition is valid.
 */
export function canTransition(
  from: ReleaseStatus,
  to: ReleaseStatus,
  releaseType?: ReleaseType
): boolean {
  const transitions = getTransitionMap(releaseType)
  return transitions[from]?.includes(to) ?? false
}

/**
 * Get valid next statuses for a given current status.
 */
export function getNextStatuses(
  current: ReleaseStatus,
  releaseType?: ReleaseType
): ReleaseStatus[] {
  const transitions = getTransitionMap(releaseType)
  return transitions[current] ?? []
}

/**
 * Validate a status transition. Throws an error if the transition is invalid.
 */
export function validateTransition(
  from: ReleaseStatus,
  to: ReleaseStatus,
  releaseType?: ReleaseType
): void {
  if (!canTransition(from, to, releaseType)) {
    throw new Error(
      `Invalid status transition from ${from} to ${to}${
        releaseType ? ` for ${releaseType} release` : ""
      }.`
    )
  }
}
