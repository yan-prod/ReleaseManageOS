import Link from "next/link"
import { listReleases } from "@/modules/releases/services/release-service"

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-700",
  PLANNING: "bg-blue-100 text-blue-700",
  IN_DEVELOPMENT: "bg-indigo-100 text-indigo-700",
  CODE_FREEZE: "bg-purple-100 text-purple-700",
  TESTING: "bg-yellow-100 text-yellow-700",
  STAGING: "bg-orange-100 text-orange-700",
  READY: "bg-green-100 text-green-700",
  DEPLOYING: "bg-cyan-100 text-cyan-700",
  DEPLOYED: "bg-emerald-100 text-emerald-700",
  ROLLED_BACK: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-500",
}

const TYPE_COLORS: Record<string, string> = {
  MAJOR: "bg-red-50 text-red-700",
  MINOR: "bg-blue-50 text-blue-700",
  PATCH: "bg-green-50 text-green-700",
  HOTFIX: "bg-orange-50 text-orange-700",
}

function formatDate(date: Date | string | null): string {
  if (!date) return "--"
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export default async function ReleasesPage() {
  const releases = await listReleases()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Releases</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and track your software releases.
          </p>
        </div>
        <Link
          href="/releases/new"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Create Release
        </Link>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Version
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Target Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Teams
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Created By
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {releases.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-12 text-center text-sm text-gray-500"
                >
                  No releases found. Create your first release to get started.
                </td>
              </tr>
            ) : (
              releases.map((release) => (
                <tr
                  key={release.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <Link
                      href={`/releases/${release.id}`}
                      className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      {release.name}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                    {release.version}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        TYPE_COLORS[release.type] ||
                        "bg-gray-50 text-gray-700"
                      }`}
                    >
                      {release.type}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        STATUS_COLORS[release.status] ||
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {release.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                    {formatDate(release.targetDate)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                    {release.teamsCount}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                    {release.createdBy.name || "Unknown"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
