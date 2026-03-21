import type { ReleaseResponse } from "../types"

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
  MAJOR: "bg-red-50 text-red-700 ring-red-600/20",
  MINOR: "bg-blue-50 text-blue-700 ring-blue-600/20",
  PATCH: "bg-green-50 text-green-700 ring-green-600/20",
  HOTFIX: "bg-orange-50 text-orange-700 ring-orange-600/20",
}

const SOURCE_ICONS: Record<string, string> = {
  JIRA: "J",
  GITHUB: "G",
  LINEAR: "L",
  MANUAL: "M",
}

function formatDate(date: Date | string | null): string {
  if (!date) return "--"
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

interface ReleaseDetailProps {
  release: ReleaseResponse
}

export function ReleaseDetail({ release }: ReleaseDetailProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold text-gray-900">
            {release.name}
          </h1>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
              TYPE_COLORS[release.type] || "bg-gray-50 text-gray-700"
            }`}
          >
            {release.type}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
              STATUS_COLORS[release.status] || "bg-gray-100 text-gray-700"
            }`}
          >
            {release.status.replace(/_/g, " ")}
          </span>
        </div>
        <p className="mt-1 text-sm text-gray-500">Version {release.version}</p>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-1 gap-6 rounded-lg border border-gray-200 bg-white p-6 sm:grid-cols-2">
        <div>
          <dt className="text-sm font-medium text-gray-500">Target Date</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {formatDate(release.targetDate)}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">Actual Date</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {formatDate(release.actualDate)}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">Created By</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {release.createdBy.name || release.createdBy.email || "Unknown"}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">Created</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {formatDate(release.createdAt)}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">Last Updated</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {formatDate(release.updatedAt)}
          </dd>
        </div>
        {release.updatedBy && (
          <div>
            <dt className="text-sm font-medium text-gray-500">Updated By</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {release.updatedBy.name ||
                release.updatedBy.email ||
                "Unknown"}
            </dd>
          </div>
        )}
      </div>

      {/* Description */}
      {release.description && (
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="text-sm font-medium text-gray-500">Description</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm text-gray-900">
            {release.description}
          </p>
        </div>
      )}

      {/* Teams */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="text-sm font-medium text-gray-500">
          Teams ({release.teams.length})
        </h2>
        {release.teams.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {release.teams.map((team) => (
              <span
                key={team.id}
                className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
              >
                {team.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-gray-400">No teams assigned.</p>
        )}
      </div>

      {/* Services */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="text-sm font-medium text-gray-500">
          Services ({release.services.length})
        </h2>
        {release.services.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {release.services.map((service) => (
              <span
                key={service.id}
                className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
              >
                {service.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-gray-400">No services assigned.</p>
        )}
      </div>

      {/* Release Items */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="text-sm font-medium text-gray-500">
          Items ({release.items.length})
        </h2>
        {release.items.length > 0 ? (
          <ul className="mt-3 divide-y divide-gray-100">
            {release.items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-3">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded bg-gray-100 text-xs font-bold text-gray-600"
                  title={item.source}
                >
                  {SOURCE_ICONS[item.source] || "?"}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-gray-900">
                    {item.title || item.externalId}
                  </p>
                  <p className="text-xs text-gray-500">
                    {item.source} &middot; {item.externalId}
                    {item.status && ` &middot; ${item.status}`}
                  </p>
                </div>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline"
                  >
                    View
                  </a>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-gray-400">
            No items linked to this release.
          </p>
        )}
      </div>
    </div>
  )
}
