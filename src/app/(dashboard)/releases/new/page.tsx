import { listTeams } from "@/modules/teams/services/team-service"
import { listServices } from "@/modules/teams/services/service-service"
import { ReleaseForm } from "@/modules/releases/components/release-form"

export default async function NewReleasePage() {
  const [teams, services] = await Promise.all([listTeams(), listServices()])

  const teamOptions = teams.map((t: { id: string; name: string }) => ({
    id: t.id,
    name: t.name,
  }))

  const serviceOptions = services.map((s: { id: string; name: string }) => ({
    id: s.id,
    name: s.name,
  }))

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
