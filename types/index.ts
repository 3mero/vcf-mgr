export interface Contact {
  id: string
  name: string
  phone: string
  email?: string
  organization?: string
  note?: string
  createdAt: number
  modifiedAt: number
  isModified: boolean
  isDuplicate?: boolean
  duplicateGroup?: string
  duplicateReason?: string
}

export interface AdvancedSearchFilters {
  name: string
  phone: string
  email: string
  organization: string
  hasEmail: boolean | null
  hasOrganization: boolean | null
  isModified: boolean | null
  dateRange: {
    from: string
    to: string
  }
}

export interface DuplicateGroup {
  id: string
  contacts: Contact[]
  reason: string
  confidence: number
}

export type LayoutMode = "cards" | "list"
export type SortMode = "name-asc" | "name-desc" | "modified-asc" | "modified-desc" | "created-asc" | "created-desc"
export type FilterMode = "all" | "modified" | "recent" | "duplicates"
