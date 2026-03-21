import { isDemoMode, MOCK_SERVICES } from "@/lib/mock-data"

const TECH_COLORS: Record<string, string> = {
  "Node.js": "bg-emerald-50 text-emerald-700",
  "TypeScript": "bg-sky-50 text-sky-700",
  "React": "bg-cyan-50 text-cyan-700",
  "Next.js": "bg-slate-800 text-white",
  "Go": "bg-sky-100 text-sky-800",
  "Python": "bg-amber-50 text-amber-700",
  "PostgreSQL": "bg-indigo-50 text-indigo-700",
  "Redis": "bg-rose-50 text-rose-700",
  "Docker": "bg-sky-50 text-sky-700",
  "Express": "bg-slate-100 text-slate-700",
  "Apache Kafka": "bg-slate-100 text-slate-700",
  "GitHub Actions": "bg-slate-100 text-slate-700",
}

export async function ServiceList() {
  let services

  if (isDemoMode()) {
    services = MOCK_SERVICES
  } else {
    const { listServices } = await import(
      "@/modules/teams/services/service-service"
    )
    services = await listServices()
  }

  if (services.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-6 w-6 text-slate-400">
            <path d="M10.362 1.093a.75.75 0 00-.724 0L2.523 5.018 10 9.143l7.477-4.125-7.115-3.925zM18 6.443l-7.25 4v8.25l6.862-3.786A.75.75 0 0018 14.25V6.443zM9.25 18.693v-8.25l-7.25-4v7.807a.75.75 0 00.388.657l6.862 3.786z" />
          </svg>
        </div>
        <h3 className="mt-4 text-lg font-medium text-slate-900">
          No services yet
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Register your first service to get started.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-100">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              Name
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              Team
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              Tech Stack
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              Deploy Target
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {services.map((service) => (
            <tr
              key={service.id}
              className="transition-colors hover:bg-slate-50"
            >
              <td className="whitespace-nowrap px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 text-violet-600">
                      <path d="M10.362 1.093a.75.75 0 00-.724 0L2.523 5.018 10 9.143l7.477-4.125-7.115-3.925zM18 6.443l-7.25 4v8.25l6.862-3.786A.75.75 0 0018 14.25V6.443zM9.25 18.693v-8.25l-7.25-4v7.807a.75.75 0 00.388.657l6.862 3.786z" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-slate-900">
                    {service.name}
                  </span>
                </div>
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                {service.teamName}
              </td>
              <td className="px-6 py-4">
                <div className="flex flex-wrap gap-1.5">
                  {service.techStack.length > 0
                    ? service.techStack.map((tech) => (
                        <span
                          key={tech}
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                            TECH_COLORS[tech] || "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {tech}
                        </span>
                      ))
                    : <span className="text-sm text-slate-400">--</span>}
                </div>
              </td>
              <td className="whitespace-nowrap px-6 py-4">
                {service.deployTarget ? (
                  <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 text-slate-400">
                      <path d="M1 3.5A1.5 1.5 0 012.5 2h15A1.5 1.5 0 0119 3.5v3A1.5 1.5 0 0117.5 8h-15A1.5 1.5 0 011 6.5v-3zM1 13.5A1.5 1.5 0 012.5 12h15a1.5 1.5 0 011.5 1.5v3A1.5 1.5 0 0117.5 18h-15A1.5 1.5 0 011 16.5v-3zM14 5.5a1 1 0 11-2 0 1 1 0 012 0zM14 15.5a1 1 0 11-2 0 1 1 0 012 0z" />
                    </svg>
                    {service.deployTarget}
                  </span>
                ) : (
                  <span className="text-sm text-slate-400">--</span>
                )}
              </td>
              <td className="whitespace-nowrap px-6 py-4">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    service.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <span
                    className={`inline-block h-1.5 w-1.5 rounded-full ${
                      service.isActive ? "bg-emerald-500" : "bg-slate-400"
                    }`}
                  />
                  {service.isActive ? "Active" : "Inactive"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
