"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"

interface Team {
  id: string
  name: string
}

interface Service {
  id: string
  name: string
}

interface ReleaseFormProps {
  teams: Team[]
  services: Service[]
  onSuccess?: () => void
}

const RELEASE_TYPES = ["MAJOR", "MINOR", "PATCH", "HOTFIX"] as const

const TYPE_DESCRIPTIONS: Record<string, string> = {
  MAJOR: "Breaking changes or major features",
  MINOR: "New features, backward compatible",
  PATCH: "Bug fixes and minor improvements",
  HOTFIX: "Urgent production fix",
}

const TYPE_COLORS: Record<string, string> = {
  MAJOR: "border-rose-200 bg-rose-50 text-rose-700",
  MINOR: "border-sky-200 bg-sky-50 text-sky-700",
  PATCH: "border-emerald-200 bg-emerald-50 text-emerald-700",
  HOTFIX: "border-orange-200 bg-orange-50 text-orange-700",
}

export function ReleaseForm({ teams, services, onSuccess }: ReleaseFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState("")
  const [version, setVersion] = useState("")
  const [type, setType] = useState<string>("MINOR")
  const [description, setDescription] = useState("")
  const [targetDate, setTargetDate] = useState("")
  const [selectedTeams, setSelectedTeams] = useState<string[]>([])
  const [selectedServices, setSelectedServices] = useState<string[]>([])

  function toggleTeam(teamId: string) {
    setSelectedTeams((prev) =>
      prev.includes(teamId)
        ? prev.filter((id) => id !== teamId)
        : [...prev, teamId]
    )
  }

  function toggleService(serviceId: string) {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    )
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError("Name is required.")
      return
    }

    if (!version.trim()) {
      setError("Version is required.")
      return
    }

    setLoading(true)

    try {
      const res = await fetch("/api/internal/releases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          version: version.trim(),
          type,
          description: description.trim() || undefined,
          targetDate: targetDate || undefined,
          teamIds: selectedTeams.length > 0 ? selectedTeams : undefined,
          serviceIds:
            selectedServices.length > 0 ? selectedServices : undefined,
        }),
      })

      const result = await res.json()

      if (!res.ok) {
        setError(result.error?.message || "Failed to create release.")
        return
      }

      if (onSuccess) {
        onSuccess()
      } else {
        router.push(`/releases/${result.data.id}`)
      }
    } catch {
      setError("An unexpected error occurred.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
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

      {/* Basic info */}
      <div>
        <h3 className="text-base font-semibold text-slate-900">
          Basic Information
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Provide the core details for this release.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Name */}
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-slate-700"
            >
              Release Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              placeholder="e.g., Sprint 42 Release"
              required
            />
            <p className="mt-1 text-xs text-slate-400">
              A descriptive name for this release.
            </p>
          </div>

          {/* Version */}
          <div>
            <label
              htmlFor="version"
              className="block text-sm font-medium text-slate-700"
            >
              Version <span className="text-rose-500">*</span>
            </label>
            <input
              id="version"
              type="text"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              placeholder="e.g., 2.1.0"
              required
            />
            <p className="mt-1 text-xs text-slate-400">
              Follow semantic versioning (major.minor.patch).
            </p>
          </div>

          {/* Target Date */}
          <div>
            <label
              htmlFor="targetDate"
              className="block text-sm font-medium text-slate-700"
            >
              Target Date
            </label>
            <input
              id="targetDate"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <p className="mt-1 text-xs text-slate-400">
              Expected release date.
            </p>
          </div>
        </div>
      </div>

      {/* Release Type */}
      <div>
        <h3 className="text-base font-semibold text-slate-900">
          Release Type
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Select the type that best describes this release.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {RELEASE_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`rounded-lg border-2 px-4 py-3 text-left transition-all ${
                type === t
                  ? `${TYPE_COLORS[t]} border-current ring-1 ring-current/20`
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <span
                className={`block text-sm font-semibold ${
                  type === t ? "" : "text-slate-900"
                }`}
              >
                {t}
              </span>
              <span
                className={`mt-0.5 block text-xs ${
                  type === t ? "opacity-75" : "text-slate-500"
                }`}
              >
                {TYPE_DESCRIPTIONS[t]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          placeholder="Describe the release scope, goals, and any important notes..."
        />
        <p className="mt-1 text-xs text-slate-400">
          Optional. Provide context for the team.
        </p>
      </div>

      {/* Teams */}
      {teams.length > 0 && (
        <div>
          <h3 className="text-base font-semibold text-slate-900">Teams</h3>
          <p className="mt-1 text-sm text-slate-500">
            Select the teams involved in this release.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {teams.map((team) => {
              const isSelected = selectedTeams.includes(team.id)
              return (
                <label
                  key={team.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 px-4 py-3 text-sm transition-all ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleTeam(team.id)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded bg-indigo-100">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 text-indigo-600">
                        <path d="M7 8a3 3 0 100-6 3 3 0 000 6zM14.5 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM1.615 16.428a1.224 1.224 0 01-.569-1.175 6.002 6.002 0 0111.908 0c.058.467-.172.92-.57 1.174A9.953 9.953 0 017 18a9.953 9.953 0 01-5.385-1.572zM14.5 16h-.106c.07-.297.088-.611.048-.933a7.47 7.47 0 00-1.588-3.755 4.502 4.502 0 015.874 2.636.818.818 0 01-.36.98A7.465 7.465 0 0114.5 16z" />
                      </svg>
                    </div>
                    <span
                      className={`font-medium ${
                        isSelected ? "text-indigo-900" : "text-slate-700"
                      }`}
                    >
                      {team.name}
                    </span>
                  </div>
                </label>
              )
            })}
          </div>
        </div>
      )}

      {/* Services */}
      {services.length > 0 && (
        <div>
          <h3 className="text-base font-semibold text-slate-900">Services</h3>
          <p className="mt-1 text-sm text-slate-500">
            Select the services included in this release.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {services.map((service) => {
              const isSelected = selectedServices.includes(service.id)
              return (
                <label
                  key={service.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 px-4 py-3 text-sm transition-all ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleService(service.id)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded bg-violet-100">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 text-violet-600">
                        <path d="M10.362 1.093a.75.75 0 00-.724 0L2.523 5.018 10 9.143l7.477-4.125-7.115-3.925zM18 6.443l-7.25 4v8.25l6.862-3.786A.75.75 0 0018 14.25V6.443zM9.25 18.693v-8.25l-7.25-4v7.807a.75.75 0 00.388.657l6.862 3.786z" />
                      </svg>
                    </div>
                    <span
                      className={`font-medium ${
                        isSelected ? "text-indigo-900" : "text-slate-700"
                      }`}
                    >
                      {service.name}
                    </span>
                  </div>
                </label>
              )
            })}
          </div>
        </div>
      )}

      {/* Submit */}
      <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading && (
            <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          )}
          {loading ? "Creating..." : "Create Release"}
        </button>
      </div>
    </form>
  )
}
