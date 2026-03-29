import Link from "next/link"
import { isDemoMode, MOCK_RELEASES } from "@/lib/mock-data"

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
  MAJOR: "bg-rose-50 text-rose-700",
  MINOR: "bg-sky-50 text-sky-700",
  PATCH: "bg-emerald-50 text-emerald-700",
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
  let releases

  if (isDemoMode()) {
    releases = MOCK_RELEASES
  } else {
    const { listReleases } = await import(
      "@/modules/releases/services/release-service"
    )
    releases = await listReleases()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Releases</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and track your software releases.
          </p>
        </div>
        <Link
          href="/releases/new"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
            <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
          </svg>
          Create Release
        </Link>
      </div>

      {/* Table */}
      {releases.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-6 w-6 text-slate-400">
              <path d="M4.606 12.97a.75.75 0 01-.134 1.051 2.494 2.494 0 00-.93 2.437 2.494 2.494 0 002.437-.93.75.75 0 111.186.918 3.995 3.995 0 01-4.482 1.332.75.75 0 01-.461-.461 3.994 3.994 0 011.332-4.482.75.75 0 011.052.134z" />
              <path d="M15.406 2.306a3.004 3.004 0 00-3.18.738l-6.642 6.642a5 5 0 00-1.264 2.058l-.473 1.42a.75.75 0 00.917.917l1.42-.473a5 5 0 002.058-1.264l6.642-6.642a3.004 3.004 0 00.738-3.18 2.993 2.993 0 00-1.216-1.216z" />
            </svg>
          </div>
          <h3 className="mt-4 text-lg font-medium text-slate-900">
            No releases yet
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Get started by creating your first release.
          </p>
          <Link
            href="/releases/new"
            className="mt-4 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            Create Release
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  Version
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  Target Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  Teams
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  Created By
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {releases.map((release) => {
                const statusColors = STATUS_COLORS[release.status] || {
                  badge: "bg-slate-100 text-slate-700",
                  dot: "bg-slate-400",
                }
                return (
                  <tr
                    key={release.id}
                    className="group transition-colors hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <Link
                        href={`/releases/${release.id}`}
                        className="text-sm font-medium text-slate-900 group-hover:text-indigo-600"
                      >
                        {release.name}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 font-mono text-sm text-slate-600">
                      {release.version}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          TYPE_COLORS[release.type] ||
                          "bg-slate-50 text-slate-700"
                        }`}
                      >
                        {release.type}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors.badge}`}
                      >
                        <span
                          className={`inline-block h-1.5 w-1.5 rounded-full ${statusColors.dot}`}
                        />
                        {release.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                      {formatDate(release.targetDate)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-slate-500">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 text-slate-400">
                          <path d="M7 8a3 3 0 100-6 3 3 0 000 6zM14.5 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM1.615 16.428a1.224 1.224 0 01-.569-1.175 6.002 6.002 0 0111.908 0c.058.467-.172.92-.57 1.174A9.953 9.953 0 017 18a9.953 9.953 0 01-5.385-1.572zM14.5 16h-.106c.07-.297.088-.611.048-.933a7.47 7.47 0 00-1.588-3.755 4.502 4.502 0 015.874 2.636.818.818 0 01-.36.98A7.465 7.465 0 0114.5 16z" />
                        </svg>
                        {release.teamsCount}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs font-medium text-slate-600">
                          {(release.createdBy.name || "?")
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)}
                        </div>
                        <span className="text-sm text-slate-600">
                          {release.createdBy.name || "Unknown"}
                        </span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
