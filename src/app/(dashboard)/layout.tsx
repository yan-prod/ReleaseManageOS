import Link from "next/link"
import { auth } from "@/lib/auth"
import { UserNav } from "@/modules/auth/components/user-nav"
import type { SessionUser } from "@/modules/auth/types"
import { redirect } from "next/navigation"

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/releases", label: "Releases" },
  { href: "/teams", label: "Teams" },
  { href: "/services", label: "Services" },
]

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  const user = session?.user as SessionUser | undefined

  if (!user) {
    redirect("/login")
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 border-r border-gray-200 bg-white">
        <div className="flex h-16 items-center border-b border-gray-200 px-6">
          <Link href="/" className="text-lg font-bold text-gray-900">
            ReleaseManageOS
          </Link>
        </div>
        <nav className="mt-4 space-y-1 px-3">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-md px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="flex h-16 items-center justify-end border-b border-gray-200 bg-white px-6">
          <UserNav user={user} />
        </header>

        {/* Page content */}
        <main className="flex-1 bg-gray-50 p-6">{children}</main>
      </div>
    </div>
  )
}
