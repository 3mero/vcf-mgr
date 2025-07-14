"use client"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Copy } from "lucide-react"
import type { Contact, DuplicateGroup } from "@/types"
import { ContactCardViewItem } from "@/components/contact-card-view-item"

interface DuplicateContactsViewProps {
  contacts: Contact[]
  duplicateGroups: DuplicateGroup[]
  onEdit: (contact: Contact) => void
  onDelete: (id: string) => void
  isPending?: boolean
  t: (key: string, replacements?: Record<string, string | number>) => string
}

export function DuplicateContactsView({
  contacts,
  duplicateGroups,
  onEdit,
  onDelete,
  isPending,
  t,
}: DuplicateContactsViewProps) {
  return (
    <div className="space-y-8">
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          <h3 className="text-lg font-semibold text-orange-800">{t("duplicateContactsViewTitle")}</h3>
        </div>
        <p className="text-orange-700 text-sm">{t("duplicateContactsViewDesc", { count: duplicateGroups.length })}</p>
      </div>

      {duplicateGroups.map((group, groupIndex) => (
        <div key={group.id} className="space-y-4">
          {/* Group Header */}
          <div className="flex items-center gap-3">
            <div className="h-px bg-orange-300 flex-1"></div>
            <div className="bg-orange-100 border border-orange-300 rounded-full px-6 py-3 flex items-center gap-3 shadow-sm">
              <div className="bg-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
                {groupIndex + 1}
              </div>
              <div className="flex items-center gap-2">
                <Copy className="h-5 w-5 text-orange-600" />
                <span className="text-orange-800 font-medium text-lg">{group.reason}</span>
              </div>
              <Badge variant="outline" className="bg-white border-orange-300 text-orange-700 font-medium">
                {group.contacts.length} {t("contactsCount")}
              </Badge>
            </div>
            <div className="h-px bg-orange-300 flex-1"></div>
          </div>

          {/* Duplicate Cards */}
          <div className="bg-gradient-to-r from-orange-50/50 to-red-50/50 p-6 rounded-xl border-2 border-orange-200 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
              {group.contacts.map((contact, contactIndex) => (
                <div key={contact.id} className="relative">
                  {/* Card number within group */}
                  <div className="absolute -top-2 -right-2 bg-orange-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold z-20 shadow-md">
                    {contactIndex + 1}
                  </div>
                  <ContactCardViewItem
                    contact={contact}
                    onEdit={() => onEdit(contact)}
                    onDelete={() => onDelete(contact.id)}
                    isPending={isPending}
                    t={t}
                  />
                </div>
              ))}
            </div>

            {/* Additional group info */}
            <div className="mt-4 pt-4 border-t border-orange-200">
              <div className="flex items-center justify-between text-sm text-orange-700">
                <span>
                  {t("matchConfidence")}: {group.confidence}%
                </span>
                <span>
                  {t("detectionDate")}: {new Date().toLocaleDateString("en-US")}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}

      {duplicateGroups.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Copy className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <p className="text-xl mb-2">{t("noDuplicates")}</p>
          <p className="text-sm">{t("allUnique")}</p>
        </div>
      )}
    </div>
  )
}
