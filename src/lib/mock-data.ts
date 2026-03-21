export const DEMO_USER = {
  id: "demo-user-1",
  name: "Yan Kofman",
  email: "yan@mano.security",
  role: "ADMIN" as const,
  type: "HUMAN" as const,
  image: null,
}

export const MOCK_TEAMS = [
  { id: "team-1", name: "Platform Team", slug: "platform-team", description: "Core platform infrastructure", membersCount: 8, servicesCount: 3, createdAt: new Date("2025-01-15") },
  { id: "team-2", name: "Frontend Team", slug: "frontend-team", description: "Web application and UI components", membersCount: 5, servicesCount: 2, createdAt: new Date("2025-02-01") },
  { id: "team-3", name: "Backend Team", slug: "backend-team", description: "API services and data processing", membersCount: 6, servicesCount: 4, createdAt: new Date("2025-01-20") },
  { id: "team-4", name: "DevOps Team", slug: "devops-team", description: "Infrastructure and deployment automation", membersCount: 3, servicesCount: 2, createdAt: new Date("2025-03-01") },
]

export const MOCK_SERVICES = [
  { id: "svc-1", name: "API Gateway", teamId: "team-1", teamName: "Platform Team", techStack: ["Node.js", "Express", "TypeScript"], deployTarget: "kubernetes", isActive: true },
  { id: "svc-2", name: "Auth Service", teamId: "team-1", teamName: "Platform Team", techStack: ["Go", "PostgreSQL"], deployTarget: "kubernetes", isActive: true },
  { id: "svc-3", name: "Web Dashboard", teamId: "team-2", teamName: "Frontend Team", techStack: ["Next.js", "React", "TypeScript"], deployTarget: "vercel", isActive: true },
  { id: "svc-4", name: "Data Pipeline", teamId: "team-3", teamName: "Backend Team", techStack: ["Python", "Apache Kafka"], deployTarget: "kubernetes", isActive: true },
  { id: "svc-5", name: "Notification Service", teamId: "team-3", teamName: "Backend Team", techStack: ["Node.js", "Redis"], deployTarget: "docker", isActive: true },
  { id: "svc-6", name: "CI/CD Pipeline", teamId: "team-4", teamName: "DevOps Team", techStack: ["GitHub Actions", "Docker"], deployTarget: "self-hosted", isActive: true },
]

export const MOCK_RELEASES = [
  {
    id: "rel-1",
    name: "Platform v2.0",
    version: "2.0.0",
    type: "MAJOR" as const,
    status: "IN_DEVELOPMENT" as const,
    targetDate: new Date("2026-04-15"),
    teamsCount: 3,
    servicesCount: 4,
    createdBy: { id: "demo-user-1", name: "Yan Kofman" },
    createdAt: new Date("2026-03-01"),
    updatedAt: new Date("2026-03-18"),
  },
  {
    id: "rel-2",
    name: "Auth Improvements",
    version: "1.5.0",
    type: "MINOR" as const,
    status: "TESTING" as const,
    targetDate: new Date("2026-03-25"),
    teamsCount: 1,
    servicesCount: 2,
    createdBy: { id: "demo-user-2", name: "David Chen" },
    createdAt: new Date("2026-03-10"),
    updatedAt: new Date("2026-03-20"),
  },
  {
    id: "rel-3",
    name: "Security Patch",
    version: "1.4.3",
    type: "HOTFIX" as const,
    status: "DEPLOYED" as const,
    targetDate: new Date("2026-03-19"),
    teamsCount: 2,
    servicesCount: 1,
    createdBy: { id: "demo-user-1", name: "Yan Kofman" },
    createdAt: new Date("2026-03-18"),
    updatedAt: new Date("2026-03-19"),
  },
  {
    id: "rel-4",
    name: "Dashboard Redesign",
    version: "1.6.0",
    type: "MINOR" as const,
    status: "PLANNING" as const,
    targetDate: new Date("2026-05-01"),
    teamsCount: 2,
    servicesCount: 2,
    createdBy: { id: "demo-user-3", name: "Sarah Miller" },
    createdAt: new Date("2026-03-15"),
    updatedAt: new Date("2026-03-15"),
  },
  {
    id: "rel-5",
    name: "API v3 Migration",
    version: "3.0.0",
    type: "MAJOR" as const,
    status: "DRAFT" as const,
    targetDate: new Date("2026-06-01"),
    teamsCount: 4,
    servicesCount: 5,
    createdBy: { id: "demo-user-1", name: "Yan Kofman" },
    createdAt: new Date("2026-03-20"),
    updatedAt: new Date("2026-03-20"),
  },
  {
    id: "rel-6",
    name: "Performance Optimization",
    version: "1.4.2",
    type: "PATCH" as const,
    status: "READY" as const,
    targetDate: new Date("2026-03-22"),
    teamsCount: 1,
    servicesCount: 3,
    createdBy: { id: "demo-user-2", name: "David Chen" },
    createdAt: new Date("2026-03-12"),
    updatedAt: new Date("2026-03-21"),
  },
]

// Detail data for individual release view
export const MOCK_RELEASE_DETAIL = {
  id: "rel-1",
  name: "Platform v2.0",
  version: "2.0.0",
  description: "Major platform release with new authentication system, improved API gateway, redesigned dashboard, and enhanced monitoring capabilities. This release includes breaking changes to the v2 API endpoints.",
  type: "MAJOR" as const,
  status: "IN_DEVELOPMENT" as const,
  targetDate: new Date("2026-04-15"),
  actualDate: null,
  createdBy: { id: "demo-user-1", name: "Yan Kofman", email: "yan@mano.security" },
  updatedBy: { id: "demo-user-2", name: "David Chen", email: "david@mano.security" },
  teams: [
    { id: "rt-1", teamId: "team-1", name: "Platform Team" },
    { id: "rt-2", teamId: "team-2", name: "Frontend Team" },
    { id: "rt-3", teamId: "team-3", name: "Backend Team" },
  ],
  services: [
    { id: "rs-1", serviceId: "svc-1", name: "API Gateway" },
    { id: "rs-2", serviceId: "svc-2", name: "Auth Service" },
    { id: "rs-3", serviceId: "svc-3", name: "Web Dashboard" },
    { id: "rs-4", serviceId: "svc-4", name: "Data Pipeline" },
  ],
  items: [
    { id: "item-1", source: "GITHUB_PR" as const, externalId: "142", title: "feat: Add OAuth2 PKCE support", status: "merged", url: "https://github.com/org/repo/pull/142", createdAt: new Date("2026-03-15") },
    { id: "item-2", source: "GITHUB_PR" as const, externalId: "145", title: "feat: Redesign API gateway routing", status: "open", url: "https://github.com/org/repo/pull/145", createdAt: new Date("2026-03-17") },
    { id: "item-3", source: "GITHUB_PR" as const, externalId: "148", title: "fix: Rate limiting edge case", status: "merged", url: "https://github.com/org/repo/pull/148", createdAt: new Date("2026-03-18") },
    { id: "item-4", source: "MONDAY_ITEM" as const, externalId: "PLAT-234", title: "Implement new dashboard widgets", status: "in_progress", url: null, createdAt: new Date("2026-03-10") },
    { id: "item-5", source: "MANUAL" as const, externalId: "DOC-1", title: "Update API migration guide", status: "pending", url: null, createdAt: new Date("2026-03-19") },
  ],
  createdAt: new Date("2026-03-01"),
  updatedAt: new Date("2026-03-18"),
}

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true" || !process.env.DATABASE_URL
}
