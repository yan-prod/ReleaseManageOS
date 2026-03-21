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
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {/* Name */}
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700"
          >
            Release Name <span className="text-red-500">*</span>
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="e.g., Sprint 42 Release"
            required
          />
        </div>

        {/* Version */}
        <div>
          <label
            htmlFor="version"
            className="block text-sm font-medium text-gray-700"
          >
            Version <span className="text-red-500">*</span>
          </label>
          <input
            id="version"
            type="text"
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="e.g., 2.1.0"
            required
          />
        </div>

        {/* Type */}
        <div>
          <label
            htmlFor="type"
            className="block text-sm font-medium text-gray-700"
          >
            Release Type
          </label>
          <select
            id="type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {RELEASE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Target Date */}
        <div>
          <label
            htmlFor="targetDate"
            className="block text-sm font-medium text-gray-700"
          >
            Target Date
          </label>
          <input
            id="targetDate"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700"
        >
          Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Describe the release scope and goals..."
        />
      </div>

      {/* Teams */}
      {teams.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Teams
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {teams.map((team) => (
              <label
                key={team.id}
                className="flex items-center space-x-2 rounded-md border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={selectedTeams.includes(team.id)}
                  onChange={() => toggleTeam(team.id)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span>{team.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Services */}
      {services.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Services
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {services.map((service) => (
              <label
                key={service.id}
                className="flex items-center space-x-2 rounded-md border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={selectedServices.includes(service.id)}
                  onChange={() => toggleService(service.id)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span>{service.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Submit */}
      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Release"}
        </button>
      </div>
    </form>
  )
}
