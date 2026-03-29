"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { getNextStatuses } from "../services/release-state-machine"
import type { ReleaseStatus, ReleaseType } from "../types"

const STATUS_COLORS: Record<string, { badge: string; dot: string }> = {
  DRAFT:          { badge: "bg-slate-100 text-slate-600",     dot: "bg-slate-400"   },
  PLANNING:       { badge: "bg-sky-100 text-sky-700",         dot: "bg-sky-500"     },
  IN_DEVELOPMENT: { badge: "bg-indigo-100 text-indigo-700",   dot: "bg-indigo-500"  },
  CODE_FREEZE:    { badge: "bg-violet-100 text-violet-700",   dot: "bg-violet-500"  },
  TESTING:        { badge: "bg-amber-100 text-amber-700",     dot: "bg-amber-500"   },
  STAGING:        { badge: "bg-orange-100 text-orange-700",   dot: "bg-orange-500"  },
  READY:          { badge: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500" },
  DEPLOYING:      { badge: "bg-cyan-100 text-cyan-700",       dot: "bg-cyan-500"    },
  DEPLOYED:       { badge: "bg-green-100 text-green-700",     dot: "bg-green-500"   },
  ROLLED_BACK:    { badge: "bg-rose-100 text-rose-700",       dot: "bg-rose-500"    },
  CANCELLED:      { badge: "bg-slate-100 text-slate-400",     dot: "bg-slate-300"   },
}

const STATUS_BUTTON_COLORS: Record<string, string> = {
  PLANNING: "bg-sky-600 hover:bg-sky-700 text-white",
  IN_DEVELOPMENT: "bg-indigo-600 hover:bg-indigo-700 text-white",
  CODE_FREEZE: "bg-violet-600 hover:bg-violet-700 text-white",
  TESTING: "bg-amber-600 hover:bg-amber-700 text-white",
  STAGING: "bg-orange-600 hover:bg-orange-700 text-white",
  READY: "bg-emerald-600 hover:bg-emerald-700 text-white",
  DEPLOYING: "bg-cyan-600 hover:bg-cyan-700 text-white",
  DEPLOYED: "bg-green-600 hover:bg-green-700 text-white",
  ROLLED_BACK: "bg-rose-600 hover:bg-rose-700 text-white",
  CANCELLED: "bg-slate-600 hover:bg-slate-700 text-white",
}

const LIFECYCLE_ORDER = [
  "DRAFT",
  "PLANNING",
  "IN_DEVELOPMENT",
  "CODE_FREEZE",
  "TESTING",
  "STAGING",
  "READY",
  "DEPLOYING",
  "DEPLOYED",
]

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
  const currentIndex = LIFECYCLE_ORDER.indexOf(currentStatus)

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
    <div className="space-y-5">
      {/* Header with current status */}
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900">
          Status Transition
        </h3>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${
            STATUS_COLORS[currentStatus]?.badge || "bg-slate-100 text-slate-700"
          }`}
        >
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              STATUS_COLORS[currentStatus]?.dot || "bg-slate-400"
            }`}
          />
          {currentStatus.replace(/_/g, " ")}
        </span>
      </div>

      {/* Progress indicator */}
      <div className="flex items-center gap-1">
        {LIFECYCLE_ORDER.map((status, index) => {
          const isCompleted = index < currentIndex
          const isCurrent = index === currentIndex
          return (
            <div key={status} className="flex flex-1 flex-col items-center gap-1.5">
              <div
                className={`h-1.5 w-full rounded-full transition-colors ${
                  isCompleted
                    ? "bg-indigo-500"
                    : isCurrent
                      ? "bg-indigo-400"
                      : "bg-slate-200"
                }`}
              />
              <span
                className={`hidden text-xs sm:block ${
                  isCurrent
                    ? "font-medium text-indigo-700"
                    : isCompleted
                      ? "text-slate-500"
                      : "text-slate-400"
                }`}
              >
                {status === "IN_DEVELOPMENT"
                  ? "Dev"
                  : status === "CODE_FREEZE"
                    ? "Freeze"
                    : status.charAt(0) + status.slice(1).toLowerCase()}
              </span>
            </div>
          )
        })}
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3">
          <div className="flex items-start gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="mt-0.5 h-5 w-5 text-rose-500">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {/* Action buttons */}
      {nextStatuses.length === 0 ? (
        <p className="text-sm text-slate-500">
          No further transitions available for this release.
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          {nextStatuses.map((status) => {
            const isDestructive = DESTRUCTIVE_STATUSES.has(status)

            if (confirmStatus === status) {
              return (
                <div
                  key={status}
                  className="flex items-center gap-2 rounded-lg border-2 border-rose-300 bg-rose-50 px-4 py-2.5"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-rose-500">
                    <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm font-medium text-rose-700">
                    Confirm {status.replace(/_/g, " ").toLowerCase()}?
                  </span>
                  <button
                    onClick={() => handleTransition(status)}
                    disabled={loading !== null}
                    className="rounded-md bg-rose-600 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
                  >
                    Yes, confirm
                  </button>
                  <button
                    onClick={() => setConfirmStatus(null)}
                    className="rounded-md bg-white px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-300 transition-colors hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              )
            }

            return (
              <button
                key={status}
                onClick={() => handleTransition(status)}
                disabled={loading !== null}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-colors disabled:opacity-50 ${
                  isDestructive
                    ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    : STATUS_BUTTON_COLORS[status] ||
                      "bg-slate-600 hover:bg-slate-700 text-white"
                }`}
              >
                {loading === status && (
                  <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                )}
                {isDestructive && !loading && (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 text-rose-500">
                    <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                )}
                {loading === status
                  ? "Transitioning..."
                  : status.replace(/_/g, " ")}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
