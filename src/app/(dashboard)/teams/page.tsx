import Link from "next/link"
import { TeamList } from "@/modules/teams/components/team-list"

export default function TeamsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Teams</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your teams and their members.
          </p>
        </div>
        <Link
          href="/teams/create"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Add Team
        </Link>
      </div>

      <TeamList />
    </div>
  )
}
