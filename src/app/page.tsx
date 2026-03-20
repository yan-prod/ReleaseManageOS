import { auth } from "@/lib/auth"
import { UserNav } from "@/modules/auth/components/user-nav"
import type { SessionUser } from "@/modules/auth/types"

export default async function Home() {
  const session = await auth()
  const user = session?.user as SessionUser | undefined

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Top navigation bar */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <h1 className="text-lg font-bold text-gray-900">ReleaseManageOS</h1>
          {user && <UserNav user={user} />}
        </div>
      </header>

      {/* Main content */}
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="rounded-lg border border-gray-200 bg-white p-8">
          <h2 className="text-2xl font-semibold text-gray-900">
            Welcome, {user?.name || "User"}
          </h2>
          {user?.role && (
            <p className="mt-2 text-sm text-gray-500">
              Role:{" "}
              <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                {user.role}
              </span>
            </p>
          )}
          <p className="mt-4 text-gray-600">
            Your release management dashboard will appear here.
          </p>
        </div>
      </div>
    </main>
  )
}
