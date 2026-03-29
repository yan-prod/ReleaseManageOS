import type {
  ReleaseStatus,
  ReleaseType,
  ReleaseItemSource,
} from "@prisma/client"

export interface ReleaseCreateInput {
  name: string
  version: string
  type: ReleaseType
  description?: string
  targetDate?: string | Date
  teamIds?: string[]
  serviceIds?: string[]
}

export interface ReleaseUpdateInput {
  name?: string
  version?: string
  type?: ReleaseType
  description?: string
  targetDate?: string | Date | null
  status?: ReleaseStatus
}

export interface ReleaseResponse {
  id: string
  name: string
  version: string
  description: string | null
  type: ReleaseType
  status: ReleaseStatus
  targetDate: Date | null
  actualDate: Date | null
  createdBy: {
    id: string
    name: string | null
    email: string | null
  }
  updatedBy: {
    id: string
    name: string | null
    email: string | null
  } | null
  teams: { id: string; teamId: string; name: string }[]
  services: { id: string; serviceId: string; name: string }[]
  items: ReleaseItemResponse[]
  createdAt: Date
  updatedAt: Date
}

export interface ReleaseItemResponse {
  id: string
  source: ReleaseItemSource
  externalId: string
  title: string | null
  status: string | null
  url: string | null
  createdAt: Date
}

export interface ReleaseListItem {
  id: string
  name: string
  version: string
  type: ReleaseType
  status: ReleaseStatus
  targetDate: Date | null
  teamsCount: number
  servicesCount: number
  createdBy: {
    id: string
    name: string | null
  }
  createdAt: Date
  updatedAt: Date
}

export interface ReleaseStatusTransition {
  from: ReleaseStatus
  to: ReleaseStatus
}

export interface ReleaseFilters {
  status?: ReleaseStatus
  type?: ReleaseType
  teamId?: string
  serviceId?: string
  search?: string
}

export interface ReleaseItemInput {
  source: ReleaseItemSource
  externalId: string
  title?: string
  status?: string
  url?: string
}

export type { ReleaseStatus, ReleaseType, ReleaseItemSource }
