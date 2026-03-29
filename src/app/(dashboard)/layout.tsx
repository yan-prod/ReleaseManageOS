import Link from "next/link"
import { UserNav } from "@/modules/auth/components/user-nav"
import type { SessionUser } from "@/modules/auth/types"
import { redirect } from "next/navigation"
import { isDemoMode, DEMO_USER } from "@/lib/mock-data"

/* ------------------------------------------------------------------ */
/*  Inline SVG Icons (20x20, fill="currentColor")                     */
/* ------------------------------------------------------------------ */

function DashboardIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" className="shrink-0">
      <path d="M2 4.5A2.5 2.5 0 014.5 2h3A2.5 2.5 0 0110 4.5v3A2.5 2.5 0 017.5 10h-3A2.5 2.5 0 012 7.5v-3zM2 12.5A2.5 2.5 0 014.5 10h3a2.5 2.5 0 012.5 2.5v3A2.5 2.5 0 017.5 18h-3A2.5 2.5 0 012 15.5v-3zM10 4.5A2.5 2.5 0 0112.5 2h3A2.5 2.5 0 0118 4.5v3a2.5 2.5 0 01-2.5 2.5h-3A2.5 2.5 0 0110 7.5v-3zM10 12.5a2.5 2.5 0 012.5-2.5h3a2.5 2.5 0 012.5 2.5v3a2.5 2.5 0 01-2.5 2.5h-3a2.5 2.5 0 01-2.5-2.5v-3z" />
    </svg>
  )
}

function ReleasesIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" className="shrink-0">
      <path d="M4.606 12.97a.75.75 0 01-.134 1.051 2.494 2.494 0 00-.93 2.437 2.494 2.494 0 002.437-.93.75.75 0 111.186.918 3.995 3.995 0 01-4.482 1.332.75.75 0 01-.461-.461 3.994 3.994 0 011.332-4.482.75.75 0 011.052.134z" />
      <path d="M15.406 2.306a3.004 3.004 0 00-3.18.738l-6.642 6.642a5 5 0 00-1.264 2.058l-.473 1.42a.75.75 0 00.917.917l1.42-.473a5 5 0 002.058-1.264l6.642-6.642a3.004 3.004 0 00.738-3.18 2.993 2.993 0 00-1.216-1.216z" />
    </svg>
  )
}

function TeamsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" className="shrink-0">
      <path d="M7 8a3 3 0 100-6 3 3 0 000 6zM14.5 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM1.615 16.428a1.224 1.224 0 01-.569-1.175 6.002 6.002 0 0111.908 0c.058.467-.172.92-.57 1.174A9.953 9.953 0 017 18a9.953 9.953 0 01-5.385-1.572zM14.5 16h-.106c.07-.297.088-.611.048-.933a7.47 7.47 0 00-1.588-3.755 4.502 4.502 0 015.874 2.636.818.818 0 01-.36.98A7.465 7.465 0 0114.5 16z" />
    </svg>
  )
}

function ServicesIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" className="shrink-0">
      <path d="M10.362 1.093a.75.75 0 00-.724 0L2.523 5.018 10 9.143l7.477-4.125-7.115-3.925zM18 6.443l-7.25 4v8.25l6.862-3.786A.75.75 0 0018 14.25V6.443zM9.25 18.693v-8.25l-7.25-4v7.807a.75.75 0 00.388.657l6.862 3.786z" />
    </svg>
  )
}

function ApprovalsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" className="shrink-0">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
    </svg>
  )
}

function EnvironmentsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" className="shrink-0">
      <path d="M1 3.5A1.5 1.5 0 012.5 2h15A1.5 1.5 0 0119 3.5v3A1.5 1.5 0 0117.5 8h-15A1.5 1.5 0 011 6.5v-3zM1 13.5A1.5 1.5 0 012.5 12h15a1.5 1.5 0 011.5 1.5v3A1.5 1.5 0 0117.5 18h-15A1.5 1.5 0 011 16.5v-3zM14 5.5a1 1 0 11-2 0 1 1 0 012 0zM14 15.5a1 1 0 11-2 0 1 1 0 012 0z" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" className="shrink-0">
      <path fillRule="evenodd" d="M7.84 1.804A1 1 0 018.82 1h2.36a1 1 0 01.98.804l.331 1.652a6.993 6.993 0 011.929 1.115l1.598-.54a1 1 0 011.186.447l1.18 2.044a1 1 0 01-.205 1.251l-1.267 1.113a7.047 7.047 0 010 2.228l1.267 1.113a1 1 0 01.206 1.25l-1.18 2.045a1 1 0 01-1.187.447l-1.598-.54a6.993 6.993 0 01-1.929 1.115l-.33 1.652a1 1 0 01-.98.804H8.82a1 1 0 01-.98-.804l-.331-1.652a6.993 6.993 0 01-1.929-1.115l-1.598.54a1 1 0 01-1.186-.447l-1.18-2.044a1 1 0 01.205-1.251l1.267-1.114a7.05 7.05 0 010-2.227L1.821 7.773a1 1 0 01-.206-1.25l1.18-2.045a1 1 0 011.187-.447l1.598.54A6.993 6.993 0 017.51 3.456l.33-1.652zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
    </svg>
  )
}

function AuditLogIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" className="shrink-0">
      <path fillRule="evenodd" d="M4.5 2A1.5 1.5 0 003 3.5v13A1.5 1.5 0 004.5 18h11a1.5 1.5 0 001.5-1.5V7.621a1.5 1.5 0 00-.44-1.06l-4.12-4.122A1.5 1.5 0 0011.378 2H4.5zm2.25 8.5a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5zm0 3a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5z" clipRule="evenodd" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Navigation configuration                                          */
/* ------------------------------------------------------------------ */

const navSections = [
  {
    label: "MAIN",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: DashboardIcon },
      { href: "/releases", label: "Releases", icon: ReleasesIcon },
    ],
  },
  {
    label: "MANAGEMENT",
    items: [
      { href: "/teams", label: "Teams", icon: TeamsIcon },
      { href: "/services", label: "Services", icon: ServicesIcon },
    ],
  },
  {
    label: "OPERATIONS",
    items: [
      { href: "/approvals", label: "Approvals", icon: ApprovalsIcon },
      { href: "/environments", label: "Environments", icon: EnvironmentsIcon },
    ],
  },
  {
    label: "ADMIN",
    items: [
      { href: "/settings", label: "Settings", icon: SettingsIcon },
      { href: "/audit-log", label: "Audit Log", icon: AuditLogIcon },
    ],
  },
]

/* ------------------------------------------------------------------ */
/*  Layout                                                             */
/* ------------------------------------------------------------------ */

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  let user: SessionUser | undefined

  if (isDemoMode()) {
    user = DEMO_USER as SessionUser
  } else {
    const { auth } = await import("@/lib/auth")
    const session = await auth()
    user = session?.user as SessionUser | undefined
  }

  if (!user) {
    redirect("/login")
  }

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?"

  return (
    <div className="flex min-h-screen">
      {/* ---- Sidebar ---- */}
      <aside className="flex w-64 flex-col bg-slate-900">
        {/* Logo */}
        <div className="flex h-14 items-center gap-2.5 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="18" height="18" className="text-white">
              <path d="M4.606 12.97a.75.75 0 01-.134 1.051 2.494 2.494 0 00-.93 2.437 2.494 2.494 0 002.437-.93.75.75 0 111.186.918 3.995 3.995 0 01-4.482 1.332.75.75 0 01-.461-.461 3.994 3.994 0 011.332-4.482.75.75 0 011.052.134z" />
              <path d="M15.406 2.306a3.004 3.004 0 00-3.18.738l-6.642 6.642a5 5 0 00-1.264 2.058l-.473 1.42a.75.75 0 00.917.917l1.42-.473a5 5 0 002.058-1.264l6.642-6.642a3.004 3.004 0 00.738-3.18 2.993 2.993 0 00-1.216-1.216z" />
            </svg>
          </div>
          <Link href="/" className="text-base font-semibold text-white tracking-tight">
            ReleaseManageOS
          </Link>
        </div>

        {/* Navigation */}
        <nav className="mt-4 flex-1 space-y-6 px-3">
          {navSections.map((section) => (
            <div key={section.label}>
              <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-slate-500">
                {section.label}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-800/50 hover:text-white"
                    >
                      <Icon />
                      {item.label}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="border-t border-slate-800 p-3">
          {/* Demo mode indicator */}
          {isDemoMode() && (
            <div className="mb-3 rounded-lg bg-amber-500/10 px-3 py-2">
              <p className="text-xs font-medium text-amber-400">Demo Mode</p>
              <p className="mt-0.5 text-xs text-amber-400/70">Using mock data</p>
            </div>
          )}

          {/* User info */}
          <div className="flex items-center gap-3 rounded-lg px-3 py-2">
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={user.name || "User"}
                className="h-8 w-8 rounded-full"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">
                {user.name || "User"}
              </p>
              <span className="inline-block rounded bg-slate-800 px-1.5 py-0.5 text-xs font-medium text-slate-400">
                {user.role}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* ---- Main content ---- */}
      <div className="flex flex-1 flex-col">
        {/* Top header bar */}
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
          {/* Breadcrumb area */}
          <div className="text-sm text-slate-500">
            {/* Breadcrumbs will be added per-page in the future */}
          </div>

          {/* User nav */}
          <UserNav user={user} />
        </header>

        {/* Page content */}
        <main className="flex-1 bg-slate-50 p-6">{children}</main>
      </div>
    </div>
  )
}
