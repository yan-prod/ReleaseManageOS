import Link from "next/link"
import { listTeams } from "@/modules/teams/services/team-service"

export async function TeamList() {
  const teams = await listTeams()

  if (teams.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
        <p className="text-gray-500">No teams found. Create your first team to get started.</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Name
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Description
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Members
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Services
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Created
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {teams.map((team) => (
            <tr key={team.id} className="hover:bg-gray-50">
              <td className="whitespace-nowrap px-6 py-4">
                <Link
                  href={`/teams/${team.id}`}
                  className="font-medium text-blue-600 hover:text-blue-800"
                >
                  {team.name}
                </Link>
              </td>
              <td className="px-6 py-4 text-sm text-gray-500">
                {team.description || "-"}
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                {team.membersCount}
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                {team.servicesCount}
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                {new Date(team.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
