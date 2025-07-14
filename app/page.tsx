"use client"

import type React from "react"
import { useState, useRef, useMemo, useTransition, useEffect, useCallback } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader as DialogHeaderShad,
  DialogTitle as DialogTitleShad,
  DialogFooter, // Import DialogFooter
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import {
  Upload,
  Plus,
  Search,
  Loader2,
  LayoutGrid,
  ListIcon,
  Filter,
  Copy,
  AlertTriangle,
  Shield,
  Languages,
  CloudUpload,
  User,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { useLanguage } from "@/contexts/language-context"

// Import types and constants
import type { Contact, AdvancedSearchFilters, DuplicateGroup, LayoutMode, SortMode, FilterMode } from "@/types"
import { STORAGE_KEY, SETTINGS_KEY, BACKUP_KEY } from "@/lib/constants"

// Import helper functions
import { readFileWithEncodingFix, parseVCF, generateVCF, calculateSimilarity } from "@/lib/vcf-parser"

// Import components
import { AppSidebar } from "@/components/app-sidebar"
import { ContactCardViewItem } from "@/components/contact-card-view-item"
import { ContactListViewItem } from "@/components/contact-list-view-item"
import { DuplicateContactsView } from "@/components/duplicate-contacts-view"
import { ContactDialogForm } from "@/components/contact-dialog-form"
import { cn } from "@/lib/utils"

export default function VCFManager() {
  const { locale, setLocale, t } = useLanguage()
  const [allContacts, setAllContacts] = useState<Contact[]>([])
  const [editingContact, setEditingContact] = useState<Contact | null>(null)
  const [isContactFormOpen, setIsContactFormOpen] = useState(false)
  const [fileName, setFileName] = useState<string>("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("cards")
  const [sortMode, setSortMode] = useState<SortMode>("name-asc")
  const [filterMode, setFilterMode] = useState<FilterMode>("all")
  const [isDragOver, setIsDragOver] = useState(false)
  const [isPending, startTransition] = useTransition()
  const scrollPositionRef = useRef<number>(0)

  // Advanced Search
  const [isAdvancedSearchOpen, setIsAdvancedSearchOpen] = useState(false)
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedSearchFilters>({
    name: "",
    phone: "",
    email: "",
    organization: "",
    hasEmail: null,
    hasOrganization: null,
    isModified: null,
    dateRange: { from: "", to: "" },
  })

  // Duplicate Detection
  const [duplicateGroups, setDuplicateGroups] = useState<DuplicateGroup[]>([])
  const [isDuplicateDialogOpen, setIsDuplicateDialogOpen] = useState(false)
  const [isDetectingDuplicates, setIsDetectingDuplicates] = useState(false)

  // Auto Backup
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(true)
  const [lastBackupTime, setLastBackupTime] = useState<number>(0)
  const [backupProgress, setBackupProgress] = useState(0)

  // Clear All Data Confirmation
  const [isConfirmClearDialogOpen, setIsConfirmClearDialogOpen] = useState(false)
  const [confirmClearInput, setConfirmClearInput] = useState("")

  // ------------------------------
  //  🔄  Auto-Backup Function
  // ------------------------------
  const performAutoBackup = useCallback(async () => {
    const now = Date.now()
    const oneHour = 60 * 60 * 1000

    // لا تقم بإنشاء نسخة احتياطية إن مرّت أقل من ساعة على آخر نسخة
    if (now - lastBackupTime < oneHour) return

    setBackupProgress(0)

    // محاكاة تقدّم النسخ الاحتياطي
    const interval = setInterval(() => {
      setBackupProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 10
      })
    }, 100)

    try {
      const backupData = {
        contacts: allContacts,
        timestamp: now,
        version: "1.0",
      }

      localStorage.setItem(BACKUP_KEY, JSON.stringify(backupData))
      setLastBackupTime(now)

      // إظهار رسالة نجاح بعد اكتمال النسخ
      setTimeout(() => {
        setBackupProgress(0)
        toast({
          title: t("backupCreated"),
          description: t("backupDescription"),
          duration: 2000,
        })
      }, 1500)
    } catch (error) {
      console.error("Backup failed:", error)
      setBackupProgress(0)
    }
  }, [allContacts, lastBackupTime, t])

  // Load data from localStorage on mount
  useEffect(() => {
    const savedContacts = localStorage.getItem(STORAGE_KEY)
    const savedSettings = localStorage.getItem(SETTINGS_KEY)

    if (savedContacts) {
      try {
        const contacts = JSON.parse(savedContacts)
        setAllContacts(contacts)
      } catch (error) {
        console.error("Error loading saved contacts:", error)
      }
    }

    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings)
        setLayoutMode(settings.layoutMode || "cards")
        setSortMode(settings.sortMode || "name-asc")
        setFilterMode(settings.filterMode || "all")
        setAutoBackupEnabled(settings.autoBackupEnabled ?? true)
        setLastBackupTime(settings.lastBackupTime || 0)
      } catch (error) {
        console.error("Error loading saved settings:", error)
      }
    }
  }, [])

  // Save contacts to localStorage whenever they change
  useEffect(() => {
    if (allContacts.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allContacts))

      // Auto backup
      if (autoBackupEnabled) {
        performAutoBackup()
      }
    }
  }, [allContacts, autoBackupEnabled, performAutoBackup])

  // Save settings to localStorage
  useEffect(() => {
    const settings = {
      layoutMode,
      sortMode,
      filterMode,
      autoBackupEnabled,
      lastBackupTime,
    }
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  }, [layoutMode, sortMode, filterMode, autoBackupEnabled, lastBackupTime])

  // Duplicate detection algorithm
  const detectDuplicates = useCallback(() => {
    setIsDetectingDuplicates(true)

    setTimeout(() => {
      const groups: DuplicateGroup[] = []
      const processed = new Set<string>()

      allContacts.forEach((contact, index) => {
        if (processed.has(contact.id)) return

        const duplicates = allContacts.filter((other, otherIndex) => {
          if (index === otherIndex || processed.has(other.id)) return false

          // Check for matches
          const nameMatch =
            contact.name && other.name && contact.name.trim().toLowerCase() === other.name.trim().toLowerCase()
          const phoneMatch =
            contact.phone && other.phone && contact.phone.replace(/\D/g, "") === other.phone.replace(/\D/g, "")
          const emailMatch = contact.email && other.email && contact.email.toLowerCase() === other.email.toLowerCase()
          const similarNameMatch = contact.name && other.name && calculateSimilarity(contact.name, other.name) > 0.8

          return nameMatch || phoneMatch || emailMatch || similarNameMatch
        })

        if (duplicates.length > 0) {
          const groupId = `group-${Date.now()}-${Math.random()}`
          let groupReason = ""

          const allInGroup = [contact, ...duplicates]
          const reasons = new Set<string>()

          const hasExactNameMatch = allInGroup.some((c1, i) =>
            allInGroup.some(
              (c2, j) => i !== j && c1.name && c2.name && c1.name.trim().toLowerCase() === c2.name.trim().toLowerCase(),
            ),
          )

          const hasExactPhoneMatch = allInGroup.some((c1, i) =>
            allInGroup.some(
              (c2, j) => i !== j && c1.phone && c2.phone && c1.phone.replace(/\D/g, "") === c2.phone.replace(/\D/g, ""),
            ),
          )

          const hasExactEmailMatch = allInGroup.some((c1, i) =>
            allInGroup.some(
              (c2, j) => i !== j && c1.email && c2.email && c1.email.toLowerCase() === c2.email.toLowerCase(),
            ),
          )

          const hasSimilarName =
            !hasExactNameMatch &&
            allInGroup.some((c1, i) =>
              allInGroup.some((c2, j) => i !== j && c1.name && c2.name && calculateSimilarity(c1.name, c2.name) > 0.8),
            )

          if (hasExactNameMatch) reasons.add(t("duplicateReasonName"))
          if (hasExactPhoneMatch) reasons.add(t("duplicateReasonPhoneNumber"))
          if (hasExactEmailMatch) reasons.add(t("duplicateReasonEmail"))
          if (hasSimilarName) reasons.add(t("duplicateReasonSimilarName"))

          if (reasons.size > 1) {
            groupReason = Array.from(reasons).join(t("duplicateReasonAnd")) + t("duplicateReasonSuffix")
          } else if (reasons.size === 1) {
            groupReason = Array.from(reasons)[0] + t("duplicateReasonSuffix")
          } else {
            groupReason = t("duplicateReasonGeneric")
          }

          allInGroup.forEach((c) => {
            processed.add(c.id)
            c.isDuplicate = true
            c.duplicateGroup = groupId
            c.duplicateReason = groupReason
          })

          groups.push({
            id: groupId,
            contacts: allInGroup,
            reason: groupReason,
            confidence: 85,
          })
        }
      })

      setDuplicateGroups(groups)
      setAllContacts((prev) => [...prev]) // إعادة تحديث الحالة
      setIsDetectingDuplicates(false)

      if (groups.length > 0) {
        toast({
          title: t("duplicatesFound"),
          description: t("duplicatesFoundDesc", { count: groups.length }),
          duration: 3000,
        })
      } else {
        toast({
          title: t("noDuplicates"),
          description: t("allUnique"),
          duration: 3000,
        })
      }
    }, 1000)
  }, [allContacts, t])

  // Remove duplicates
  const removeDuplicates = (groupId: string, keepContactId: string) => {
    const group = duplicateGroups.find((g) => g.id === groupId)
    if (!group) return

    const contactsToRemove = group.contacts.filter((c) => c.id !== keepContactId)
    const updatedContacts = allContacts.filter((c) => !contactsToRemove.some((remove) => remove.id === c.id))

    // Update remaining contact
    const remainingContact = updatedContacts.find((c) => c.id === keepContactId)
    if (remainingContact) {
      remainingContact.isDuplicate = false
      remainingContact.duplicateGroup = undefined
      remainingContact.duplicateReason = undefined
    }

    setAllContacts(updatedContacts)
    setDuplicateGroups((prev) => prev.filter((g) => g.id !== groupId))

    toast({
      title: t("duplicatesRemoved"),
      description: t("duplicatesRemovedDesc", { count: contactsToRemove.length }),
      duration: 3000,
    })
  }

  const saveScrollPosition = useCallback(() => {
    const mainElement = document.querySelector("main")
    if (mainElement) {
      scrollPositionRef.current = mainElement.scrollTop
    }
  }, [])

  const restoreScrollPosition = useCallback(() => {
    setTimeout(() => {
      const mainElement = document.querySelector("main")
      if (mainElement) {
        mainElement.scrollTop = scrollPositionRef.current
      }
    }, 100)
  }, [])

  const handleFileUpload = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".vcf")) {
      toast({
        title: t("fileTypeError"),
        description: t("fileTypeErrorDesc"),
        variant: "destructive",
        duration: 3000,
      })
      return
    }
    setFileName(file.name)
    setIsLoading(true)
    setSearchTerm("")
    try {
      const content = await readFileWithEncodingFix(file)
      const parsedContacts = parseVCF(content)
      startTransition(() => setAllContacts(parsedContacts))
      toast({
        title: t("fileUploadedSuccess"),
        description: t("fileUploadedSuccessDesc", { count: parsedContacts.length }),
        duration: 3000,
      })
    } catch (error) {
      console.error("Error processing VCF file:", error)
      toast({
        title: t("fileProcessingError"),
        description: t("fileProcessingErrorDesc"),
        variant: "destructive",
        duration: 3000,
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileInputChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      await handleFileUpload(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const files = Array.from(e.dataTransfer.files)
    const vcfFile = files.find((file) => file.name.toLowerCase().endsWith(".vcf"))
    if (vcfFile) {
      await handleFileUpload(vcfFile)
    } else {
      toast({
        title: t("fileTypeError"),
        description: t("fileTypeErrorDesc"),
        variant: "destructive",
        duration: 3000,
      })
    }
  }

  const handleSaveContact = (formData: FormData) => {
    saveScrollPosition()

    const name = formData.get("name") as string
    const phoneRaw = formData.get("phone") as string
    const phone = phoneRaw.startsWith("+")
      ? "+" + phoneRaw.substring(1).replace(/[^\d]/g, "")
      : phoneRaw.replace(/[^\d]/g, "")
    const email = formData.get("email") as string
    const organization = formData.get("organization") as string
    const note = formData.get("note") as string

    if (!name && !phone) {
      toast({
        title: t("incompleteData"),
        description: t("incompleteDataDesc"),
        variant: "destructive",
        duration: 3000,
      })
      return
    }

    const now = Date.now()
    const contactData: Contact = {
      id: editingContact?.id || now.toString() + Math.random().toString(36).substring(2, 9),
      name,
      phone,
      email: email || undefined,
      organization: organization || undefined,
      note: note || undefined,
      createdAt: editingContact?.createdAt || now,
      modifiedAt: now,
      isModified: true,
    }

    if (editingContact) {
      startTransition(() => {
        setAllContacts((prev) => prev.map((c) => (c.id === editingContact.id ? contactData : c)))
      })
      toast({ title: t("contactUpdated"), duration: 3000 })
    } else {
      startTransition(() => {
        setAllContacts((prev) => [...prev, contactData])
      })
      toast({ title: t("newContactAdded"), duration: 3000 })
    }

    setEditingContact(null)
    setIsContactFormOpen(false)
    restoreScrollPosition()
  }

  const handleDeleteContact = (id: string) => {
    saveScrollPosition()
    startTransition(() => setAllContacts((prev) => prev.filter((c) => c.id !== id)))
    toast({ title: t("contactDeleted"), duration: 3000 })
    restoreScrollPosition()
  }

  const handleExport = () => {
    if (displayedContacts.length === 0) {
      toast({
        title: t("noContactsToExport"),
        description: t("noContactsToExportDesc"),
        variant: "destructive",
        duration: 3000,
      })
      return
    }
    const vcfContent = generateVCF(displayedContacts)
    const blob = new Blob([vcfContent], { type: "text/vcard;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = fileName || "contacts.vcf"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast({
      title: t("fileExported"),
      description: t("fileExportedDesc", { count: displayedContacts.length }),
      duration: 3000,
    })
  }

  const handleClearAllData = () => {
    // Open confirmation dialog first
    setIsConfirmClearDialogOpen(true)
    setConfirmClearInput("") // Clear previous input
  }

  const confirmClearData = () => {
    const requiredWord = locale === "ar" ? t("confirmWordDelete") : "delete"
    if (confirmClearInput.toLowerCase() === requiredWord.toLowerCase()) {
      setAllContacts([])
      setFileName("")
      setDuplicateGroups([])
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem(BACKUP_KEY)
      toast({ title: t("allDataCleared"), duration: 3000 })
      setIsConfirmClearDialogOpen(false)
    } else {
      toast({
        title: t("incompleteData"), // Reusing incompleteData for generic input error
        description: t("confirmDeleteDesc", { confirmWord: requiredWord }),
        variant: "destructive",
        duration: 3000,
      })
    }
  }

  const restoreFromBackup = () => {
    try {
      const backupData = localStorage.getItem(BACKUP_KEY)
      if (backupData) {
        const backup = JSON.parse(backupData)
        setAllContacts(backup.contacts || [])
        toast({
          title: t("backupRestored"),
          description: t("backupRestoredDesc", { count: backup.contacts?.length || 0 }),
          duration: 3000,
        })
      } else {
        toast({
          title: t("noBackupFound"),
          description: t("noBackupFoundDesc"),
          variant: "destructive",
          duration: 3000,
        })
      }
    } catch (error) {
      toast({
        title: t("restoreError"),
        description: t("restoreErrorDesc"),
        variant: "destructive",
        duration: 3000,
      })
    }
  }

  // Advanced search logic
  const applyAdvancedFilters = (contacts: Contact[]): Contact[] => {
    return contacts.filter((contact) => {
      // Text filters
      if (advancedFilters.name && !contact.name?.toLowerCase().includes(advancedFilters.name.toLowerCase())) {
        return false
      }
      if (advancedFilters.phone && !contact.phone?.includes(advancedFilters.phone)) {
        return false
      }
      if (advancedFilters.email && !contact.email?.toLowerCase().includes(advancedFilters.email.toLowerCase())) {
        return false
      }
      if (
        advancedFilters.organization &&
        !contact.organization?.toLowerCase().includes(advancedFilters.organization.toLowerCase())
      ) {
        return false
      }

      // Boolean filters
      if (advancedFilters.hasEmail !== null) {
        const hasEmail = !!contact.email
        if (hasEmail !== advancedFilters.hasEmail) return false
      }
      if (advancedFilters.hasOrganization !== null) {
        const hasOrg = !!contact.organization
        if (hasOrg !== advancedFilters.hasOrganization) return false
      }
      if (advancedFilters.isModified !== null) {
        if (contact.isModified !== advancedFilters.isModified) return false
      }

      // Date range filter
      if (advancedFilters.dateRange.from || advancedFilters.dateRange.to) {
        const contactDate = new Date(contact.modifiedAt)
        if (advancedFilters.dateRange.from) {
          const fromDate = new Date(advancedFilters.dateRange.from)
          if (contactDate < fromDate) return false
        }
        if (advancedFilters.dateRange.to) {
          const toDate = new Date(advancedFilters.dateRange.to)
          toDate.setHours(23, 59, 59, 999) // End of day
          if (contactDate > toDate) return false
        }
      }

      return true
    })
  }

  const displayedContacts = useMemo(() => {
    let filtered = [...allContacts]

    // Apply basic search filter
    if (searchTerm) {
      const lowerSearchTerm = searchTerm.toLowerCase()
      filtered = filtered.filter(
        (c) =>
          (c.name && c.name.toLowerCase().includes(lowerSearchTerm)) ||
          (c.phone && c.phone.includes(lowerSearchTerm)) ||
          (c.email && c.email.toLowerCase().includes(lowerSearchTerm)) ||
          (c.organization && c.organization.toLowerCase().includes(lowerSearchTerm)),
      )
    }

    // Apply advanced filters
    if (isAdvancedSearchOpen) {
      filtered = applyAdvancedFilters(filtered)
    }

    // Apply category filter
    if (filterMode === "modified") {
      filtered = filtered.filter((c) => c.isModified)
    } else if (filterMode === "recent") {
      const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000
      filtered = filtered.filter((c) => c.modifiedAt > oneDayAgo || c.createdAt > oneDayAgo)
    } else if (filterMode === "duplicates") {
      filtered = filtered.filter((c) => c.isDuplicate)
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortMode) {
        case "name-asc":
          return (a.name || "").localeCompare(b.name || "", locale) // Use current locale for name sorting
        case "name-desc":
          return (b.name || "").localeCompare(a.name || "", locale) // Use current locale for name sorting
        case "modified-asc":
          return a.modifiedAt - b.modifiedAt
        case "modified-desc":
          return b.modifiedAt - a.modifiedAt
        case "created-asc":
          return a.createdAt - b.createdAt
        case "created-desc":
          return b.createdAt - a.createdAt
        default:
          return 0
      }
    })

    return filtered
  }, [allContacts, searchTerm, filterMode, sortMode, advancedFilters, isAdvancedSearchOpen, locale])

  const stats = useMemo(() => {
    const total = allContacts.length
    const modified = allContacts.filter((c) => c.isModified).length
    const recent = allContacts.filter((c) => {
      const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000
      return c.modifiedAt > oneDayAgo || c.createdAt > oneDayAgo
    }).length
    const duplicates = allContacts.filter((c) => c.isDuplicate).length

    return { total, modified, recent, duplicates }
  }, [allContacts])

  const requiredConfirmWord = locale === "ar" ? t("confirmWordDelete") : "delete"
  const isConfirmButtonEnabled = confirmClearInput.toLowerCase() === requiredConfirmWord.toLowerCase()

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-background" dir={locale === "ar" ? "rtl" : "ltr"}>
        {/* Fixed Sidebar */}
        <AppSidebar
          stats={stats}
          onClearData={handleClearAllData} // Use the new handler
          onExport={handleExport}
          onRestoreBackup={restoreFromBackup}
          fileName={fileName}
          displayedContactsCount={displayedContacts.length}
          autoBackupEnabled={autoBackupEnabled}
          onToggleAutoBackup={setAutoBackupEnabled}
          lastBackupTime={lastBackupTime}
          t={t} // Pass translation function
          locale={locale} // Pass locale for dir
        />

        {/* Main Content Area */}
        <div
          className={cn(
            "flex-1 flex flex-col overflow-auto", // flex-1 to take remaining width, overflow-auto for scrolling
            // Removed explicit margins here, as AppSidebar (which contains Sidebar with collapsible="none")
            // already takes its width as a flex item.
            // The main content will naturally fill the remaining space.
          )}
        >
          <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
            <div className="flex h-16 items-center gap-4 px-4">
              {/* SidebarTrigger for mobile only */}
              <SidebarTrigger className="-mr-1 md:hidden" />
              <div className="flex-1 flex items-center gap-4">
                <div className="flex-1 max-w-md">
                  <div className="relative">
                    <Search
                      className={`absolute ${locale === "ar" ? "right-3" : "left-3"} top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground`}
                    />
                    <Input
                      type="text"
                      placeholder={t("searchPlaceholder")}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className={`${locale === "ar" ? "pr-10" : "pl-10"} bg-background`}
                      disabled={isPending}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsAdvancedSearchOpen(!isAdvancedSearchOpen)}
                    className={isAdvancedSearchOpen ? "bg-primary/10 border-primary" : ""}
                  >
                    <Filter className="h-4 w-4 ml-1" />
                    {t("advancedSearch")}
                  </Button>
                  <Select value={filterMode} onValueChange={(value: FilterMode) => setFilterMode(value)}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("all")}</SelectItem>
                      <SelectItem value="modified">{t("modified")}</SelectItem>
                      <SelectItem value="recent">{t("recent")}</SelectItem>
                      <SelectItem value="duplicates">{t("duplicates")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={sortMode} onValueChange={(value: SortMode) => setSortMode(value)}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="name-asc">{t("nameAsc")}</SelectItem>
                      <SelectItem value="name-desc">{t("nameDesc")}</SelectItem>
                      <SelectItem value="modified-desc">{t("modifiedDesc")}</SelectItem>
                      <SelectItem value="modified-asc">{t("modifiedAsc")}</SelectItem>
                      <SelectItem value="created-desc">{t("createdDesc")}</SelectItem>
                      <SelectItem value="created-asc">{t("createdAsc")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-1">
                    <Button
                      variant={layoutMode === "cards" ? "default" : "outline"}
                      size="icon"
                      onClick={() => setLayoutMode("cards")}
                      title={t("cardView")}
                    >
                      <LayoutGrid className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={layoutMode === "list" ? "default" : "outline"}
                      size="icon"
                      onClick={() => setLayoutMode("list")}
                      title={t("listView")}
                    >
                      <ListIcon className="h-4 w-4" />
                    </Button>
                  </div>
                  {/* Language Toggle Button */}
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
                    title={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
                  >
                    <Languages className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Advanced Search Panel */}
              {isAdvancedSearchOpen && (
                <div className="border-t border-border bg-card/50 p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <Label className="text-xs">{t("name")}</Label>
                      <Input
                        placeholder={t("searchPlaceholder")}
                        value={advancedFilters.name}
                        onChange={(e) => setAdvancedFilters((prev) => ({ ...prev, name: e.target.value }))}
                        className="h-8"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">{t("phoneNumber")}</Label>
                      <Input
                        placeholder={t("searchPlaceholder")}
                        value={advancedFilters.phone}
                        onChange={(e) => setAdvancedFilters((prev) => ({ ...prev, phone: e.target.value }))}
                        className="h-8"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">{t("email")}</Label>
                      <Input
                        placeholder={t("searchPlaceholder")}
                        value={advancedFilters.email}
                        onChange={(e) => setAdvancedFilters((prev) => ({ ...prev, email: e.target.value }))}
                        className="h-8"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">{t("organization")}</Label>
                      <Input
                        placeholder={t("searchPlaceholder")}
                        value={advancedFilters.organization}
                        onChange={(e) => setAdvancedFilters((prev) => ({ ...prev, organization: e.target.value }))}
                        className="h-8"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">{t("fromDate")}</Label>
                      <Input
                        type="date"
                        value={advancedFilters.dateRange.from}
                        onChange={(e) =>
                          setAdvancedFilters((prev) => ({
                            ...prev,
                            dateRange: { ...prev.dateRange, from: e.target.value },
                          }))
                        }
                        className="h-8"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">{t("toDate")}</Label>
                      <Input
                        type="date"
                        value={advancedFilters.dateRange.to}
                        onChange={(e) =>
                          setAdvancedFilters((prev) => ({
                            ...prev,
                            dateRange: { ...prev.dateRange, to: e.target.value },
                          }))
                        }
                        className="h-8"
                      />
                    </div>
                    <div className={`flex items-center space-x-2 ${locale === "ar" ? "space-x-reverse" : ""}`}>
                      <Checkbox
                        id="hasEmail"
                        checked={advancedFilters.hasEmail === true}
                        onCheckedChange={(checked) =>
                          setAdvancedFilters((prev) => ({
                            ...prev,
                            hasEmail: checked ? true : null,
                          }))
                        }
                      />
                      <Label htmlFor="hasEmail" className="text-xs">
                        {t("hasEmail")}
                      </Label>
                    </div>
                    <div className={`flex items-center space-x-2 ${locale === "ar" ? "space-x-reverse" : ""}`}>
                      <Checkbox
                        id="isModified"
                        checked={advancedFilters.isModified === true}
                        onCheckedChange={(checked) =>
                          setAdvancedFilters((prev) => ({
                            ...prev,
                            isModified: checked ? true : null,
                          }))
                        }
                      />
                      <Label htmlFor="isModified" className="text-xs">
                        {t("isModified")}
                      </Label>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setAdvancedFilters({
                          name: "",
                          phone: "",
                          email: "",
                          organization: "",
                          hasEmail: null,
                          hasOrganization: null,
                          isModified: null,
                          dateRange: { from: "", to: "" },
                        })
                      }
                    >
                      {t("clearFilters")}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </header>

          <main className="flex-1 overflow-auto">
            <div className="container mx-auto px-6 py-6 max-w-none">
              <div className="space-y-6">
                {/* Auto Backup Progress */}
                {backupProgress > 0 && (
                  <Alert>
                    <Shield className="h-4 w-4" />
                    <AlertDescription>
                      <div className="flex items-center gap-2">
                        <span>{t("creatingBackup")}</span>
                        <Progress value={backupProgress} className="flex-1 max-w-32" />
                        <span>{backupProgress}%</span>
                      </div>
                    </AlertDescription>
                  </Alert>
                )}

                {/* File Upload Area */}
                <Card
                  className={`border-2 border-dashed transition-colors ${
                    isDragOver ? "border-primary bg-primary/5" : "border-muted-foreground/25"
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <CardContent className="flex flex-col items-center justify-center py-8 text-center">
                    <CloudUpload
                      className={`h-12 w-12 mb-4 ${isDragOver ? "text-primary" : "text-muted-foreground"}`}
                    />
                    <h3 className="text-lg font-semibold mb-2">{isDragOver ? t("dropFileHere") : t("dragFileHere")}</h3>
                    <p className="text-muted-foreground mb-4">{t("supportsVcf")}</p>
                    <div className="flex gap-2">
                      <Button onClick={() => fileInputRef.current?.click()} disabled={isLoading}>
                        {isLoading ? (
                          <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                        ) : (
                          <Upload className="h-4 w-4 ml-2" />
                        )}
                        {isLoading ? t("loading") : t("selectFile")}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setEditingContact(null)
                          setIsContactFormOpen(true)
                        }}
                      >
                        <Plus className="h-4 w-4 ml-2" />
                        {t("addContact")}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={detectDuplicates}
                        disabled={isDetectingDuplicates || allContacts.length === 0}
                      >
                        {isDetectingDuplicates ? (
                          <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                        ) : (
                          <Copy className="h-4 w-4 ml-2" />
                        )}
                        {isDetectingDuplicates ? t("detecting") : t("detectDuplicates")}
                      </Button>
                    </div>
                    <input
                      type="file"
                      accept=".vcf"
                      onChange={handleFileInputChange}
                      ref={fileInputRef}
                      className="hidden"
                    />
                    {fileName && (
                      <p className="text-sm text-muted-foreground mt-2">
                        {t("loadedFile")} {fileName}
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* Duplicate Groups Alert */}
                {duplicateGroups.length > 0 && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <div className="flex items-center justify-between">
                        <span>{t("duplicatesFound", { count: duplicateGroups.length })}</span>
                        <Button variant="outline" size="sm" onClick={() => setIsDuplicateDialogOpen(true)}>
                          {t("viewDuplicates")}
                        </Button>
                      </div>
                    </AlertDescription>
                  </Alert>
                )}

                {/* Contacts Display */}
                <div className="bg-card rounded-lg border border-border p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold">
                      {t("contacts")} ({displayedContacts.length} {t("of")} {allContacts.length})
                    </h2>
                  </div>

                  {isLoading || isPending ? (
                    <div className="text-center py-12">
                      <Loader2 className="h-16 w-16 mx-auto animate-spin text-primary mb-6" />
                      <p className="text-muted-foreground text-xl">{t("loadingContacts")}</p>
                    </div>
                  ) : displayedContacts.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <User className="h-16 w-16 mx-auto mb-6 opacity-50" />
                      <p className="text-xl mb-2">
                        {allContacts.length > 0 ? t("noMatchingResults") : t("noContacts")}
                      </p>
                      <p className="text-sm">{allContacts.length === 0 ? t("uploadOrAdd") : t("adjustSearch")}</p>
                    </div>
                  ) : filterMode === "duplicates" ? (
                    // عرض خاص للمكررات
                    <DuplicateContactsView
                      contacts={displayedContacts}
                      duplicateGroups={duplicateGroups}
                      onEdit={(contact) => {
                        setEditingContact(contact)
                        setIsContactFormOpen(true)
                      }}
                      onDelete={handleDeleteContact}
                      isPending={isPending}
                      t={t} // Pass translation function
                    />
                  ) : (
                    <>
                      {layoutMode === "cards" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
                          {displayedContacts.map((contact) => (
                            <ContactCardViewItem
                              key={contact.id}
                              contact={contact}
                              onEdit={() => {
                                setEditingContact(contact)
                                setIsContactFormOpen(true)
                              }}
                              onDelete={() => handleDeleteContact(contact.id)}
                              isPending={isPending}
                              t={t} // Pass translation function
                            />
                          ))}
                        </div>
                      )}
                      {layoutMode === "list" && (
                        <div className="space-y-3">
                          {displayedContacts.map((contact) => (
                            <ContactListViewItem
                              key={contact.id}
                              contact={contact}
                              onEdit={() => {
                                setEditingContact(contact)
                                setIsContactFormOpen(true)
                              }}
                              onDelete={() => handleDeleteContact(contact.id)}
                              isPending={isPending}
                              t={t} // Pass translation function
                            />
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </main>
        </div>

        {/* Contact Form Dialog */}
        <Dialog
          open={isContactFormOpen}
          onOpenChange={(open) => {
            if (!open) setEditingContact(null)
            setIsContactFormOpen(open)
          }}
        >
          <ContactDialogForm
            contact={editingContact}
            onSave={handleSaveContact}
            onClose={() => {
              setEditingContact(null)
              setIsContactFormOpen(false)
            }}
            t={t} // Pass translation function
          />
        </Dialog>

        {/* Duplicate Management Dialog */}
        <Dialog open={isDuplicateDialogOpen} onOpenChange={setIsDuplicateDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto" dir={locale === "ar" ? "rtl" : "ltr"}>
            <DialogHeaderShad>
              <DialogTitleShad>{t("manageDuplicateContacts")}</DialogTitleShad>
              <DialogDescription>
                {t("manageDuplicateContactsDesc", { count: duplicateGroups.length })}
              </DialogDescription>
            </DialogHeaderShad>

            <div className="space-y-6">
              <DuplicateContactsView
                contacts={displayedContacts}
                duplicateGroups={duplicateGroups}
                onEdit={(contact) => {
                  setEditingContact(contact)
                  setIsContactFormOpen(true)
                  setIsDuplicateDialogOpen(false) // Close duplicate dialog when opening edit
                }}
                onDelete={handleDeleteContact}
                isPending={isPending}
                t={t}
              />
            </div>
          </DialogContent>
        </Dialog>

        {/* Confirm Clear All Data Dialog */}
        <Dialog open={isConfirmClearDialogOpen} onOpenChange={setIsConfirmClearDialogOpen}>
          <DialogContent
            className="sm:max-w-md bg-card border-border text-foreground"
            dir={locale === "ar" ? "rtl" : "ltr"}
          >
            <DialogHeaderShad>
              <DialogTitleShad className="text-destructive">{t("confirmDeleteTitle")}</DialogTitleShad>
              <DialogDescription className="text-muted-foreground">
                {t("confirmDeleteDesc", { confirmWord: requiredConfirmWord })}
              </DialogDescription>
            </DialogHeaderShad>
            <div className="py-4">
              <Input
                type="text"
                placeholder={requiredConfirmWord}
                value={confirmClearInput}
                onChange={(e) => setConfirmClearInput(e.target.value)}
                className="bg-input border-input placeholder:text-muted-foreground"
              />
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsConfirmClearDialogOpen(false)}
                className="border-secondary text-secondary-foreground hover:bg-secondary/10"
              >
                {t("cancel")}
              </Button>
              <Button variant="destructive" onClick={confirmClearData} disabled={!isConfirmButtonEnabled}>
                {t("clearAllData")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </SidebarProvider>
  )
}
