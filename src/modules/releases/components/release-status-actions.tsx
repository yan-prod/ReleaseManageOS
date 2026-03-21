"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { getNextStatuses } from "../services/release-state-machine"
import type { ReleaseStatus, ReleaseType } from "../types"

const STATUS_BUTTON_COLORS: Record<string, string> = {
  PLANNING: "bg-blue-600 hover:bg-blue-700 text-white",
  IN_DEVELOPMENT: "bg-indigo-600 hover:bg-indigo-700 text-white",
  CODE_FREEZE: "bg-purple-600 hover:bg-purple-700 text-white",
  TESTING: "bg-yellow-600 hover:bg-yellow-700 text-white",
  STAGING: "bg-orange-600 hover:bg-orange-700 text-white",
  READY: "bg-green-600 hover:bg-green-700 text-white",
  DEPLOYING: "bg-cyan-600 hover:bg-cyan-700 text-white",
  DEPLOYED: "bg-emerald-600 hover:bg-emerald-700 text-white",
  ROLLED_BACK: "bg-red-600 hover:bg-red-700 text-white",
  CANCELLED: "bg-gray-600 hover:bg-gray-700 text-white",
}

const DESTRUCTIVE_STATUSES = new Set(["CANCELLED", "ROLLED_BACK"])

interface ReleaseStatusActionsProps {
  releaseId: string
  currentStatus: ReleaseStatus
  releaseType: ReleaseType
}

export function ReleaseStatusActions({
  releaseId,
  currentStatus,
  releaseType,
}: ReleaseStatusActionsProps) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmStatus, setConfirmStatus] = useState<string | null>(null)

  const nextStatuses = getNextStatuses(currentStatus, releaseType)

  if (nextStatuses.length === 0) {
    return (
      <p className="text-sm text-gray-500">
        No further transitions available.
      </p>
    )
  }

  async function handleTransition(status: string) {
    if (DESTRUCTIVE_STATUSES.has(status) && confirmStatus !== status) {
      setConfirmStatus(status)
      return
    }

    setConfirmStatus(null)
    setError(null)
    setLoading(status)

    try {
      const res = await fetch(
        `/api/internal/releases/${releaseId}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      )

      const result = await res.json()

      if (!res.ok) {
        setError(result.error?.message || "Failed to transition status.")
        return
      }

      router.refresh()
    } catch {
      setError("An unexpected error occurred.")
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-gray-700">
        Transition Status
      </h3>

      {error && (
        <div className="rounded-md bg-red-50 p-3">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {nextStatuses.map((status) => (
          <div key={status} className="relative">
            {confirmStatus === status ? (
              <div className="flex items-center gap-2 rounded-md border border-red-300 bg-red-50 px-3 py-2">
                <span className="text-sm text-red-700">
                  Confirm {status.replace(/_/g, " ")}?
                </span>
                <button
                  onClick={() => handleTransition(status)}
                  disabled={loading !== null}
                  className="rounded bg-red-600 px-2 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  Yes
                </button>
                <button
                  onClick={() => setConfirmStatus(null)}
                  className="rounded bg-white px-2 py-1 text-xs font-medium text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50"
                >
                  No
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleTransition(status)}
                disabled={loading !== null}
                className={`rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${
                  STATUS_BUTTON_COLORS[status] ||
                  "bg-gray-600 hover:bg-gray-700 text-white"
                }`}
              >
                {loading === status
                  ? "Transitioning..."
                  : status.replace(/_/g, " ")}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
