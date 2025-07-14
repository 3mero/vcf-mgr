"use client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Phone, Mail, User, Briefcase, Clock, Edit, Trash2, Copy } from "lucide-react"
import type { Contact } from "@/types"

interface ContactListViewItemProps {
  contact: Contact
  onEdit: () => void
  onDelete: () => void
  isPending?: boolean
  t: (key: string, replacements?: Record<string, string | number>) => string
}

export function ContactListViewItem({ contact, onEdit, onDelete, isPending, t }: ContactListViewItemProps) {
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <Card
      className={`bg-card border-border shadow-md hover:shadow-primary/10 transition-all duration-200 group ${
        contact.isDuplicate ? "border-orange-300 bg-orange-50/30" : ""
      }`}
    >
      {/* Duplicate strip at the top */}
      {contact.isDuplicate && (
        <div className="bg-orange-500 text-white px-4 py-2 text-sm font-medium flex items-center gap-2">
          <Copy className="h-4 w-4" />
          <span>{contact.duplicateReason || t("duplicateReasonGeneric")}</span>
        </div>
      )}

      <CardContent className="p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex-1 min-w-0 space-y-1 sm:space-y-1.5">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary flex-shrink-0" />
            <h3
              className="text-base sm:text-md font-semibold truncate text-primary"
              title={contact.name || t("undefined")}
            >
              {contact.name || t("undefined")}
            </h3>
            {contact.isModified && (
              <Badge className="bg-primary text-primary-foreground text-xs">{t("isModified")}</Badge>
            )}
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            {contact.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span
                  style={{ direction: "ltr", unicodeBidi: "embed" }}
                  className="truncate text-foreground/90"
                  title={contact.phone}
                >
                  {contact.phone}
                </span>
              </div>
            )}
            {contact.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="truncate text-foreground/90" title={contact.email}>
                  {contact.email}
                </span>
              </div>
            )}
            {contact.organization && (
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="truncate text-muted-foreground" title={contact.organization}>
                  {contact.organization}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>
              {t("lastModified")}: {formatDate(contact.modifiedAt)}
            </span>
          </div>
        </div>

        <div className="flex gap-2 mt-2 sm:mt-0 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="sm"
            variant="outline"
            className="border-primary text-primary hover:bg-primary/10 px-2.5 py-1 text-xs sm:text-sm bg-transparent"
            onClick={onEdit}
            disabled={isPending}
          >
            <Edit className="h-3.5 w-3.5 sm:h-4 w-4 sm:ml-1" />
            <span className="hidden sm:inline">{t("edit")}</span>
          </Button>
          <Button
            size="sm"
            variant="destructive"
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground px-2.5 py-1 text-xs sm:text-sm"
            onClick={onDelete}
            disabled={isPending}
          >
            <Trash2 className="h-3.5 w-3.5 sm:h-4 w-4 sm:ml-1" />
            <span className="hidden sm:inline">{t("delete")}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
