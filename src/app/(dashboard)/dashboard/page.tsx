import Link from "next/link"
import { isDemoMode, MOCK_RELEASES, MOCK_TEAMS, MOCK_SERVICES } from "@/lib/mock-data"

/* ------------------------------------------------------------------ */
/*  Status colors                                                      */
/* ------------------------------------------------------------------ */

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

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

/* ------------------------------------------------------------------ */
/*  Stat card icon SVGs                                                */
/* ------------------------------------------------------------------ */

function ReleasesStatIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" className="text-slate-400">
      <path d="M4.606 12.97a.75.75 0 01-.134 1.051 2.494 2.494 0 00-.93 2.437 2.494 2.494 0 002.437-.93.75.75 0 111.186.918 3.995 3.995 0 01-4.482 1.332.75.75 0 01-.461-.461 3.994 3.994 0 011.332-4.482.75.75 0 011.052.134z" />
      <path d="M15.406 2.306a3.004 3.004 0 00-3.18.738l-6.642 6.642a5 5 0 00-1.264 2.058l-.473 1.42a.75.75 0 00.917.917l1.42-.473a5 5 0 002.058-1.264l6.642-6.642a3.004 3.004 0 00.738-3.18 2.993 2.993 0 00-1.216-1.216z" />
    </svg>
  )
}

function ActiveStatIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" className="text-indigo-400">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-11.25a.75.75 0 00-1.5 0v2.5h-2.5a.75.75 0 000 1.5h2.5v2.5a.75.75 0 001.5 0v-2.5h2.5a.75.75 0 000-1.5h-2.5v-2.5z" clipRule="evenodd" />
    </svg>
  )
}

function DeployedStatIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" className="text-emerald-400">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
    </svg>
  )
}

function TeamsStatIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" className="text-slate-400">
      <path d="M7 8a3 3 0 100-6 3 3 0 000 6zM14.5 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM1.615 16.428a1.224 1.224 0 01-.569-1.175 6.002 6.002 0 0111.908 0c.058.467-.172.92-.57 1.174A9.953 9.953 0 017 18a9.953 9.953 0 01-5.385-1.572zM14.5 16h-.106c.07-.297.088-.611.048-.933a7.47 7.47 0 00-1.588-3.755 4.502 4.502 0 015.874 2.636.818.818 0 01-.36.98A7.465 7.465 0 0114.5 16z" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Page component                                                     */
/* ------------------------------------------------------------------ */

export default async function DashboardPage() {
  let releases, teams, services

  if (isDemoMode()) {
    releases = MOCK_RELEASES
    teams = MOCK_TEAMS
    services = MOCK_SERVICES
  } else {
    const [relMod, teamMod, svcMod] = await Promise.all([
      import("@/modules/releases/services/release-service"),
      import("@/modules/teams/services/team-service"),
      import("@/modules/teams/services/service-service"),
    ])
    ;[releases, teams, services] = await Promise.all([
      relMod.listReleases(),
      teamMod.listTeams(),
      svcMod.listServices(),
    ])
  }

  const activeStatuses = new Set([
    "PLANNING",
    "IN_DEVELOPMENT",
    "CODE_FREEZE",
    "TESTING",
    "STAGING",
    "READY",
    "DEPLOYING",
  ])
  const activeReleases = releases.filter((r) => activeStatuses.has(r.status))
  const deployedThisMonth = releases.filter((r) => {
    if (r.status !== "DEPLOYED") return false
    const now = new Date()
    const updated = new Date(r.updatedAt)
    return (
      updated.getMonth() === now.getMonth() &&
      updated.getFullYear() === now.getFullYear()
    )
  })

  // Status breakdown
  const statusCounts: Record<string, number> = {}
  for (const r of releases) {
    statusCounts[r.status] = (statusCounts[r.status] || 0) + 1
  }

  // Recent releases (sorted by updatedAt desc, top 5)
  const recentReleases = [...releases]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
    .slice(0, 5)

  // Upcoming releases (future target date)
  const now = new Date()
  const upcomingReleases = [...releases]
    .filter((r) => r.targetDate && new Date(r.targetDate) > now)
    .sort(
      (a, b) =>
        new Date(a.targetDate!).getTime() - new Date(b.targetDate!).getTime()
    )

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          {getGreeting()}, Yan
        </h1>
        <p className="mt-1 text-sm text-slate-500">{today}</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Releases */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Total Releases</p>
            <ReleasesStatIcon />
          </div>
          <p className="mt-3 text-3xl font-semibold text-slate-900">
            {releases.length}
          </p>
        </div>

        {/* Active */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Active</p>
            <ActiveStatIcon />
          </div>
          <p className="mt-3 text-3xl font-semibold text-indigo-600">
            {activeReleases.length}
          </p>
        </div>

        {/* Deployed This Month */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Deployed This Month</p>
            <DeployedStatIcon />
          </div>
          <p className="mt-3 text-3xl font-semibold text-emerald-600">
            {deployedThisMonth.length}
          </p>
        </div>

        {/* Teams */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Teams</p>
            <TeamsStatIcon />
          </div>
          <p className="mt-3 text-3xl font-semibold text-slate-900">
            {teams.length}
          </p>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Releases (2/3) */}
        <div className="col-span-1 lg:col-span-2 rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Releases
            </h2>
            <Link
              href="/releases"
              className="text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700"
            >
              View all
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentReleases.map((release) => (
              <Link
                key={release.id}
                href={`/releases/${release.id}`}
                className="flex items-center justify-between px-5 py-3.5 transition-colors hover:bg-slate-50"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-slate-900">
                      {release.name}
                    </p>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        TYPE_COLORS[release.type] || "bg-slate-50 text-slate-700"
                      }`}
                    >
                      {release.type}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    v{release.version} -- {release.createdBy.name}
                  </p>
                </div>
                <div className="ml-4 flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      STATUS_COLORS[release.status]?.badge ||
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    <span
                      className={`inline-block h-1.5 w-1.5 rounded-full ${
                        STATUS_COLORS[release.status]?.dot || "bg-slate-400"
                      }`}
                    />
                    {release.status.replace(/_/g, " ")}
                  </span>
                </div>
              </Link>
            ))}
            {recentReleases.length === 0 && (
              <div className="px-5 py-12 text-center">
                <p className="text-sm text-slate-500">No releases yet.</p>
                <Link
                  href="/releases/new"
                  className="mt-3 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
                >
                  Create Release
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Release Status Breakdown (1/3) */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Release Status
            </h2>
          </div>
          <div className="space-y-1 p-5">
            {Object.entries(statusCounts).map(([status, count]) => {
              const colors = STATUS_COLORS[status] || {
                badge: "bg-slate-100 text-slate-700",
                dot: "bg-slate-400",
              }
              return (
                <div
                  key={status}
                  className="flex items-center justify-between rounded-lg px-3 py-2 transition-colors hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-block h-2 w-2 rounded-full ${colors.dot}`}
                    />
                    <span className="text-sm text-slate-700">
                      {status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    {count}
                  </span>
                </div>
              )
            })}
            {Object.keys(statusCounts).length === 0 && (
              <p className="py-4 text-center text-sm text-slate-500">
                No data available.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Releases */}
      {upcomingReleases.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Upcoming Releases
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingReleases.map((release) => {
              const daysUntil = Math.ceil(
                (new Date(release.targetDate!).getTime() - now.getTime()) /
                  (1000 * 60 * 60 * 24)
              )
              return (
                <Link
                  key={release.id}
                  href={`/releases/${release.id}`}
                  className="rounded-lg border border-slate-200 p-4 transition-all hover:border-indigo-200 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900">
                        {release.name}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-slate-500">
                        v{release.version}
                      </p>
                    </div>
                    <span
                      className={`ml-2 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${
                        STATUS_COLORS[release.status]?.badge ||
                        "bg-slate-100 text-slate-700"
                      }`}
                    >
                      <span
                        className={`inline-block h-1.5 w-1.5 rounded-full ${
                          STATUS_COLORS[release.status]?.dot || "bg-slate-400"
                        }`}
                      />
                      {release.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                      <path fillRule="evenodd" d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2z" clipRule="evenodd" />
                    </svg>
                    <span>{formatDate(release.targetDate)}</span>
                    <span className="text-slate-300">|</span>
                    <span
                      className={
                        daysUntil <= 3
                          ? "font-medium text-amber-600"
                          : "text-slate-500"
                      }
                    >
                      {daysUntil === 1
                        ? "Tomorrow"
                        : `${daysUntil} days away`}
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
