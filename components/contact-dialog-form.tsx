"use client"

import { DialogDescription } from "@/components/ui/dialog"

import type React from "react"
import { useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  DialogContent,
  DialogFooter as DialogFooterShad,
  DialogHeader as DialogHeaderShad,
  DialogTitle as DialogTitleShad,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import type { Contact } from "@/types"
import { useLanguage } from "@/contexts/language-context"

interface ContactDialogFormProps {
  contact: Contact | null
  onSave: (formData: FormData) => void
  onClose: () => void
  t: (key: string, replacements?: Record<string, string | number>) => string
}

export function ContactDialogForm({ contact, onSave, onClose, t }: ContactDialogFormProps) {
  const [isPendingForm, startFormTransition] = useTransition()
  const { locale } = useLanguage() // Get locale for dir

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    startFormTransition(() => {
      onSave(formData)
    })
  }

  return (
    <DialogContent className="sm:max-w-md bg-card border-border text-foreground" dir={locale === "ar" ? "rtl" : "ltr"}>
      <DialogHeaderShad>
        <DialogTitleShad className="text-primary">{contact ? t("editContact") : t("addNewContact")}</DialogTitleShad>
        <DialogDescription className="text-muted-foreground">
          {contact ? t("editContactDesc") : t("addNewContactDesc")}
        </DialogDescription>
      </DialogHeaderShad>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 py-4">
        <div className="space-y-1 sm:space-y-1.5">
          <Label htmlFor="name" className="text-sm">
            {t("name")}
          </Label>
          <Input
            id="name"
            name="name"
            defaultValue={contact?.name || ""}
            placeholder={t("name")}
            className="bg-input border-input placeholder:text-muted-foreground"
            disabled={isPendingForm}
          />
        </div>

        <div className="space-y-1 sm:space-y-1.5">
          <Label htmlFor="phone" className="text-sm">
            {t("phoneNumber")}
          </Label>
          <Input
            id="phone"
            name="phone"
            defaultValue={contact?.phone || ""}
            placeholder={t("phoneNumber")}
            className="bg-input border-input placeholder:text-muted-foreground"
            disabled={isPendingForm}
          />
        </div>

        <div className="space-y-1 sm:space-y-1.5">
          <Label htmlFor="email" className="text-sm">
            {t("email")}
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={contact?.email || ""}
            placeholder={t("email")}
            className="bg-input border-input placeholder:text-muted-foreground"
            disabled={isPendingForm}
          />
        </div>

        <div className="space-y-1 sm:space-y-1.5">
          <Label htmlFor="organization" className="text-sm">
            {t("organization")}
          </Label>
          <Input
            id="organization"
            name="organization"
            defaultValue={contact?.organization || ""}
            placeholder={t("organization")}
            className="bg-input border-input placeholder:text-muted-foreground"
            disabled={isPendingForm}
          />
        </div>

        <div className="space-y-1 sm:space-y-1.5">
          <Label htmlFor="note" className="text-sm">
            {t("notes")}
          </Label>
          <Textarea
            id="note"
            name="note"
            defaultValue={contact?.note || ""}
            placeholder={t("notes")}
            className="min-h-[80px] sm:min-h-[90px] bg-input border-input placeholder:text-muted-foreground"
            disabled={isPendingForm}
          />
        </div>

        <DialogFooterShad className="pt-4 sm:pt-5">
          <Button
            type="button"
            variant="outline"
            className="border-secondary text-secondary-foreground hover:bg-secondary/10 disabled:opacity-50 text-sm bg-transparent"
            onClick={onClose}
            disabled={isPendingForm}
          >
            {t("cancel")}
          </Button>
          <Button
            type="submit"
            className="bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50 text-sm"
            disabled={isPendingForm}
          >
            {isPendingForm ? t("saving") : contact ? t("saveChanges") : t("add")}
          </Button>
        </DialogFooterShad>
      </form>
    </DialogContent>
  )
}
