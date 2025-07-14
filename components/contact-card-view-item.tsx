"use client"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Phone, Mail, User, Briefcase, StickyNote, Clock, Edit, Trash2, Copy } from "lucide-react"
import type { Contact } from "@/types"

interface ContactCardViewItemProps {
  contact: Contact
  onEdit: () => void
  onDelete: () => void
  isPending?: boolean
  t: (key: string, replacements?: Record<string, string | number>) => string
}

export function ContactCardViewItem({ contact, onEdit, onDelete, isPending, t }: ContactCardViewItemProps) {
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <Card
      className={`relative flex flex-col bg-card border-border shadow-lg hover:shadow-primary/20 transition-all duration-300 group ${
        contact.isDuplicate ? "border-orange-300 bg-orange-50/30" : ""
      }`}
    >
      {/* Duplicate badge at the top */}
      {contact.isDuplicate && (
        <div className="bg-orange-500 text-white px-3 py-2 text-center text-sm font-medium rounded-t-lg">
          <div className="flex items-center justify-center gap-2">
            <Copy className="h-4 w-4" />
            <span>{contact.duplicateReason || t("duplicateReasonGeneric")}</span>
          </div>
        </div>
      )}

      {contact.isModified && (
        <Badge className="absolute top-2 left-2 z-10 bg-primary text-primary-foreground">{t("isModified")}</Badge>
      )}

      <CardHeader className={`pb-2 ${contact.isDuplicate ? "pt-3" : "pt-3"}`}>
        <div className="flex justify-between items-start gap-2">
          <div className="min-w-0 flex-1">
            <CardTitle className="text-base sm:text-lg flex items-center gap-1.5 text-primary">
              <User className="h-4 w-4 sm:h-5 w-5 flex-shrink-0" />
              <span className="truncate block" title={contact.name || t("undefined")}>
                {contact.name || t("undefined")}
              </span>
            </CardTitle>
            {contact.organization && (
              <p
                className="text-xs sm:text-sm text-muted-foreground flex items-center gap-1 mt-1 truncate"
                title={contact.organization}
              >
                <Briefcase className="h-3 w-3 sm:h-3.5 w-3.5 flex-shrink-0" />
                <span className="truncate block">{contact.organization}</span>
              </p>
            )}
          </div>
        </div>
      </CardHeader>

      {/* Rest of the card content */}
      <CardContent className="space-y-2 text-xs sm:text-sm flex-grow pt-1.5 pb-2">
        {contact.phone && (
          <div className="flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 sm:h-4 w-4 text-muted-foreground flex-shrink-0" />
            <span
              style={{ direction: "ltr", unicodeBidi: "embed" }}
              className="truncate block text-foreground/90"
              title={contact.phone}
            >
              {contact.phone}
            </span>
          </div>
        )}
        {contact.email && (
          <div className="flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 sm:h-4 w-4 text-muted-foreground flex-shrink-0" />
            <span className="truncate block text-foreground/90" title={contact.email}>
              {contact.email}
            </span>
          </div>
        )}
        {contact.note && (
          <div className="pt-2 mt-2 border-t border-border/50">
            <div className="flex items-start gap-1.5">
              <StickyNote className="h-3.5 w-3.5 sm:h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
              <p className="text-xs text-muted-foreground whitespace-pre-wrap break-words max-h-20 overflow-y-auto p-0.5 rounded bg-background/30">
                {contact.note}
              </p>
            </div>
          </div>
        )}

        <div className="pt-2 mt-2 border-t border-border/50 text-xs text-muted-foreground">
          <div className="flex items-center gap-1 mb-1">
            <Clock className="h-3 w-3" />
            <span>
              {t("lastModified")}: {formatDate(contact.modifiedAt)}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="border-t border-border/50 pt-2.5 pb-2.5 flex gap-1.5 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          size="sm"
          variant="outline"
          className="border-primary text-primary hover:bg-primary/10 px-2 py-1 text-xs bg-transparent"
          onClick={onEdit}
          disabled={isPending}
        >
          <Edit className="h-3.5 w-3.5" />
          <span className="ml-1 hidden sm:inline">{t("edit")}</span>
        </Button>
        <Button
          size="sm"
          variant="destructive"
          className="bg-destructive hover:bg-destructive/90 text-destructive-foreground px-2 py-1 text-xs"
          onClick={onDelete}
          disabled={isPending}
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span className="ml-1 hidden sm:inline">{t("delete")}</span>
        </Button>
      </CardFooter>
    </Card>
  )
}
