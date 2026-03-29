import { ServiceList } from "@/modules/teams/components/service-list"

export default function ServicesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Services</h1>
        <p className="mt-1 text-sm text-slate-500">
          View registered services and their ownership.
        </p>
      </div>

      <ServiceList />
    </div>
  )
}
