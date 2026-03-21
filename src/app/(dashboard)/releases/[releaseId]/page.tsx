import Link from "next/link"
import { notFound } from "next/navigation"
import { ReleaseDetail } from "@/modules/releases/components/release-detail"
import { ReleaseStatusActions } from "@/modules/releases/components/release-status-actions"
import { isDemoMode, MOCK_RELEASE_DETAIL } from "@/lib/mock-data"

export default async function ReleaseDetailPage({
  params,
}: {
  params: Promise<{ releaseId: string }>
}) {
  const { releaseId } = await params

  let release

  if (isDemoMode()) {
    release = MOCK_RELEASE_DETAIL
  } else {
    const { getRelease } = await import(
      "@/modules/releases/services/release-service"
    )
    release = await getRelease(releaseId)
  }

  if (!release) {
    notFound()
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500">
        <Link
          href="/releases"
          className="transition-colors hover:text-slate-700"
        >
          Releases
        </Link>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 text-slate-300">
          <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
        </svg>
        <span className="font-medium text-slate-900">{release.name}</span>
      </nav>

      <ReleaseDetail release={release} />

      {/* Status Actions */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <ReleaseStatusActions
          releaseId={release.id}
          currentStatus={release.status}
          releaseType={release.type}
        />
      </div>
    </div>
  )
}
