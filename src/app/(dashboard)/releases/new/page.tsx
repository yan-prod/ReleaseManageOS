import { isDemoMode, MOCK_TEAMS, MOCK_SERVICES } from "@/lib/mock-data"
import { ReleaseForm } from "@/modules/releases/components/release-form"

export default async function NewReleasePage() {
  let teamOptions: { id: string; name: string }[]
  let serviceOptions: { id: string; name: string }[]

  if (isDemoMode()) {
    teamOptions = MOCK_TEAMS.map((t) => ({ id: t.id, name: t.name }))
    serviceOptions = MOCK_SERVICES.map((s) => ({ id: s.id, name: s.name }))
  } else {
    const { listTeams } = await import("@/modules/teams/services/team-service")
    const { listServices } = await import("@/modules/teams/services/service-service")
    const [teams, services] = await Promise.all([listTeams(), listServices()])
    teamOptions = teams.map((t: { id: string; name: string }) => ({ id: t.id, name: t.name }))
    serviceOptions = services.map((s: { id: string; name: string }) => ({ id: s.id, name: s.name }))
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Create Release
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Define a new release with its scope, teams, and services.
        </p>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <ReleaseForm teams={teamOptions} services={serviceOptions} />
      </div>
    </div>
  )
}
