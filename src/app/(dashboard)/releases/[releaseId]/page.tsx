import { notFound } from "next/navigation"
import { getRelease } from "@/modules/releases/services/release-service"
import { ReleaseDetail } from "@/modules/releases/components/release-detail"
import { ReleaseStatusActions } from "@/modules/releases/components/release-status-actions"

export default async function ReleaseDetailPage({
  params,
}: {
  params: Promise<{ releaseId: string }>
}) {
  const { releaseId } = await params
  const release = await getRelease(releaseId)

  if (!release) {
    notFound()
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <ReleaseDetail release={release} />

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <ReleaseStatusActions
          releaseId={release.id}
          currentStatus={release.status}
          releaseType={release.type}
        />
      </div>
    </div>
  )
}
