import type { ReleaseResponse } from "../types"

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

const TYPE_COLORS: Record<string, string> = {
  MAJOR: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20",
  MINOR: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20",
  PATCH: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
  HOTFIX: "bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-600/20",
}

const SOURCE_STYLES: Record<string, { bg: string; text: string }> = {
  GITHUB_PR: { bg: "bg-slate-900", text: "text-white" },
  MONDAY_ITEM: { bg: "bg-indigo-100", text: "text-indigo-700" },
  JIRA: { bg: "bg-sky-100", text: "text-sky-700" },
  LINEAR: { bg: "bg-violet-100", text: "text-violet-700" },
  MANUAL: { bg: "bg-slate-100", text: "text-slate-600" },
}

const SOURCE_LABELS: Record<string, string> = {
  GITHUB_PR: "GH",
  MONDAY_ITEM: "MO",
  JIRA: "JI",
  LINEAR: "LI",
  MANUAL: "MA",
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
  const statusColors = STATUS_COLORS[release.status] || {
    badge: "bg-slate-100 text-slate-700",
    dot: "bg-slate-400",
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-900">
              {release.name}
            </h1>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                TYPE_COLORS[release.type] || "bg-slate-50 text-slate-700"
              }`}
            >
              {release.type}
            </span>
          </div>
          <p className="mt-1 font-mono text-sm text-slate-500">
            v{release.version}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${statusColors.badge}`}
        >
          <span
            className={`inline-block h-2 w-2 rounded-full ${statusColors.dot}`}
          />
          {release.status.replace(/_/g, " ")}
        </span>
      </div>

      {/* Two-column info cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main info (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Details card */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                Release Details
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-5 p-6">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Target Date
                </dt>
                <dd className="mt-1 text-sm text-slate-900">
                  {formatDate(release.targetDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Actual Date
                </dt>
                <dd className="mt-1 text-sm text-slate-900">
                  {formatDate(release.actualDate)}
                </dd>
              </div>
            </div>
            {release.description && (
              <div className="border-t border-slate-100 px-6 py-5">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Description
                </dt>
                <dd className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                  {release.description}
                </dd>
              </div>
            )}
          </div>
        </div>

        {/* Meta card (1/3) */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">Meta</h2>
          </div>
          <div className="space-y-5 p-6">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Created By
              </dt>
              <dd className="mt-1.5 flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-xs font-medium text-indigo-700">
                  {(release.createdBy.name || "?")
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2)}
                </div>
                <span className="text-sm text-slate-900">
                  {release.createdBy.name || release.createdBy.email || "Unknown"}
                </span>
              </dd>
            </div>
            {release.updatedBy && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Updated By
                </dt>
                <dd className="mt-1.5 flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-medium text-slate-600">
                    {(release.updatedBy.name || "?")
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)}
                  </div>
                  <span className="text-sm text-slate-900">
                    {release.updatedBy.name ||
                      release.updatedBy.email ||
                      "Unknown"}
                  </span>
                </dd>
              </div>
            )}
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Created
              </dt>
              <dd className="mt-1 text-sm text-slate-900">
                {formatDate(release.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Last Updated
              </dt>
              <dd className="mt-1 text-sm text-slate-900">
                {formatDate(release.updatedAt)}
              </dd>
            </div>
          </div>
        </div>
      </div>

      {/* Teams */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Teams
          </h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {release.teams.length}
          </span>
        </div>
        {release.teams.length > 0 ? (
          <div className="flex flex-wrap gap-2 p-6">
            {release.teams.map((team) => (
              <div
                key={team.id}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded bg-indigo-100">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 text-indigo-600">
                    <path d="M7 8a3 3 0 100-6 3 3 0 000 6zM14.5 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM1.615 16.428a1.224 1.224 0 01-.569-1.175 6.002 6.002 0 0111.908 0c.058.467-.172.92-.57 1.174A9.953 9.953 0 017 18a9.953 9.953 0 01-5.385-1.572zM14.5 16h-.106c.07-.297.088-.611.048-.933a7.47 7.47 0 00-1.588-3.755 4.502 4.502 0 015.874 2.636.818.818 0 01-.36.98A7.465 7.465 0 0114.5 16z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-slate-700">
                  {team.name}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-8 text-center">
            <p className="text-sm text-slate-400">No teams assigned.</p>
          </div>
        )}
      </div>

      {/* Services */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Services
          </h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {release.services.length}
          </span>
        </div>
        {release.services.length > 0 ? (
          <div className="flex flex-wrap gap-2 p-6">
            {release.services.map((service) => (
              <div
                key={service.id}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded bg-violet-100">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 text-violet-600">
                    <path d="M10.362 1.093a.75.75 0 00-.724 0L2.523 5.018 10 9.143l7.477-4.125-7.115-3.925zM18 6.443l-7.25 4v8.25l6.862-3.786A.75.75 0 0018 14.25V6.443zM9.25 18.693v-8.25l-7.25-4v7.807a.75.75 0 00.388.657l6.862 3.786z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-slate-700">
                  {service.name}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-8 text-center">
            <p className="text-sm text-slate-400">No services assigned.</p>
          </div>
        )}
      </div>

      {/* Release Items */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Items
          </h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {release.items.length}
          </span>
        </div>
        {release.items.length > 0 ? (
          <ul className="divide-y divide-slate-100">
            {release.items.map((item) => {
              const sourceStyle = SOURCE_STYLES[item.source] || {
                bg: "bg-slate-100",
                text: "text-slate-600",
              }
              const sourceLabel = SOURCE_LABELS[item.source] || "?"
              const itemStatusColor =
                item.status === "merged"
                  ? "bg-green-100 text-green-700"
                  : item.status === "open"
                    ? "bg-sky-100 text-sky-700"
                    : item.status === "in_progress"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-slate-100 text-slate-600"

              return (
                <li
                  key={item.id}
                  className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-slate-50"
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold ${sourceStyle.bg} ${sourceStyle.text}`}
                    title={item.source}
                  >
                    {sourceLabel}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {item.title || item.externalId}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.source.replace(/_/g, " ")} -- {item.externalId}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {item.status && (
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${itemStatusColor}`}
                      >
                        {item.status}
                      </span>
                    )}
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 transition-colors hover:text-indigo-700"
                      >
                        View
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                          <path fillRule="evenodd" d="M4.25 5.5a.75.75 0 00-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 00.75-.75v-4a.75.75 0 011.5 0v4A2.25 2.25 0 0112.75 17h-8.5A2.25 2.25 0 012 14.75v-8.5A2.25 2.25 0 014.25 4h5a.75.75 0 010 1.5h-5zm7.25-.75a.75.75 0 01.75-.75h3.25a.75.75 0 01.75.75v3.25a.75.75 0 01-1.5 0V6.31l-5.47 5.47a.75.75 0 01-1.06-1.06l5.47-5.47h-1.94a.75.75 0 01-.75-.75z" clipRule="evenodd" />
                        </svg>
                      </a>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="px-6 py-8 text-center">
            <p className="text-sm text-slate-400">
              No items linked to this release.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
