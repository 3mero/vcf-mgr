"use client"

import React, { createContext, useState, useContext, useEffect, type ReactNode } from "react"

type Locale = "ar" | "en"

interface LanguageContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: string, replacements?: Record<string, string | number>) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

const translations: Record<Locale, Record<string, string>> = {
  ar: {
    searchPlaceholder: "ابحث في جهات الاتصال...",
    advancedSearch: "بحث متقدم",
    all: "الكل",
    modified: "المُعدّلة",
    recent: "الحديثة",
    duplicates: "المكررة",
    nameAsc: "الاسم (أ-ي)",
    nameDesc: "الاسم (ي-أ)",
    modifiedDesc: "الأحدث تعديلاً",
    modifiedAsc: "الأقدم تعديلاً",
    createdDesc: "الأحدث إضافة",
    createdAsc: "الأقدم إضافة",
    cardView: "عرض كبطاقات",
    listView: "عرض كقائمة",
    name: "الاسم",
    phoneNumber: "رقم الهاتف",
    email: "البريد الإلكتروني",
    organization: "المؤسسة",
    fromDate: "من تاريخ",
    toDate: "إلى تاريخ",
    hasEmail: "له بريد إلكتروني",
    isModified: "مُعدّل",
    clearFilters: "مسح الفلاتر",
    creatingBackup: "جاري إنشاء نسخة احتياطية محليه في جهازك ...", // Updated translation
    backupCreated: "تم إنشاء نسخة احتياطية",
    backupDescription: "تم حفظ بياناتك بنجاح",
    fileTypeError: "خطأ في نوع الملف",
    fileTypeErrorDesc: "يرجى اختيار ملف VCF صحيح",
    dropFileHere: "أفلت الملف هنا",
    dragFileHere: "اسحب ملف VCF هنا أو انقر للاختيار",
    supportsVcf: "يدعم ملفات .vcf فقط",
    selectFile: "اختيار ملف",
    loading: "جاري التحميل...",
    addContact: "إضافة جهة اتصال",
    detectDuplicates: "كشف التكرارات",
    detecting: "جاري البحث...",
    loadedFile: "الملف المحمل:",
    duplicatesFound: "تم العثور على تكرارات",
    duplicatesFoundDesc: "تم العثور على {count} مجموعة من جهات الاتصال المكررة",
    fileUploadedSuccess: "تم تحميل الملف بنجاح",
    fileUploadedSuccessDesc: "تم تحميل {count} جهة اتصال",
    fileProcessingError: "خطأ في معالجة الملف",
    fileProcessingErrorDesc: "تعذر تحليل ملف VCF. تأكد من أن الملف صحيح وغير تالف.",
    contacts: "جهات الاتصال",
    of: "من",
    loadingContacts: "جاري تحميل ومعالجة جهات الاتصال...",
    noMatchingResults: "لا توجد نتائج مطابقة للبحث أو الفلتر",
    noContacts: "لا توجد جهات اتصال",
    uploadOrAdd: "قم بتحميل ملف VCF أو إضافة جهة اتصال جديدة",
    adjustSearch: "جرّب تعديل البحث أو الفلتر",
    duplicateContactsViewTitle: "جهات الاتصال المكررة",
    duplicateContactsViewDesc:
      "تم العثور على {count} مجموعة من جهات الاتصال المكررة. يمكنك مراجعة كل مجموعة وتعديل أو حذف الجهات حسب الحاجة.",
    duplicateGroup: "مجموعة مكررة -",
    match: "تطابق",
    contactsCount: "جهات اتصال",
    lastModified: "آخر تعديل:",
    keepThis: "الاحتفاظ بهذه",
    noDuplicates: "لا توجد جهات اتصال مكررة",
    allUnique: "جميع جهات الاتصال فريدة ولا تحتوي على تكرارات",
    editContact: "تعديل جهة الاتصال",
    addNewContact: "إضافة جهة اتصال جديدة",
    editContactDesc: "قم بتعديل بيانات جهة الاتصال.",
    addNewContactDesc: "أدخل بيانات جهة الاتصال الجديدة.",
    undefined: "غير محدد",
    cancel: "إلغاء",
    saveChanges: "حفظ التعديلات",
    add: "إضافة",
    saving: "جاري الحفظ...",
    incompleteData: "بيانات غير مكتملة",
    incompleteDataDesc: "يجب إدخال الاسم أو رقم الهاتف على الأقل",
    contactUpdated: "تم تحديث جهة الاتصال",
    newContactAdded: "تم إضافة جهة اتصال جديدة",
    contactDeleted: "تم حذف جهة الاتصال",
    noContactsToExport: "لا توجد جهات اتصال للتصدير",
    noContactsToExportDesc: "يرجى تحميل ملف أو إضافة جهات اتصال",
    fileExported: "تم تصدير الملف",
    fileExportedDesc: "تم تصدير {count} جهة اتصال",
    allDataCleared: "تم مسح جميع البيانات",
    backupRestored: "تم استرداد النسخة الاحتياطية",
    backupRestoredDesc: "تم استرداد {count} جهة اتصال",
    noBackupFound: "لا توجد نسخة احتياطية",
    noBackupFoundDesc: "لم يتم العثور على نسخة احتياطية محفوظة",
    restoreError: "خطأ في الاسترداد",
    restoreErrorDesc: "تعذر استرداد النسخة الاحتياطية",
    totalContacts: "إجمالي جهات الاتصال",
    modifiedContacts: "المُعدّلة",
    recentContacts: "الحديثة (24 ساعة)",
    duplicateContacts: "المكررة",
    export: "تصدير",
    restoreBackup: "استرداد نسخة احتياطية",
    clearAllData: "مسح جميع البيانات",
    autoBackup: "النسخ التلقائي",
    lastBackup: "آخر نسخة:",
    currentFile: "الملف الحالي",
    professionalVcfManager: "مدير ملفات VCF الاحترافي",
    contactManagement: "إدارة جهات الاتصال",
    edit: "تعديل",
    delete: "حذف",
    phone: "📞",
    mail: "📧",
    organizationIcon: "🏢",
    lastModifiedIcon: "📅",
    detectionDate: "تاريخ الكشف:",
    matchConfidence: "مستوى التطابق:",
    manageDuplicateContacts: "إدارة جهات الاتصال المكررة",
    manageDuplicateContactsDesc:
      "تم العثور على {count} مجموعة من جهات الاتصال المكررة. اختر الجهة التي تريد الاحتفاظ بها.",
    duplicateReasonName: "الاسم",
    duplicateReasonPhoneNumber: "رقم الهاتف",
    duplicateReasonEmail: "البريد الإلكتروني",
    duplicateReasonSimilarName: "اسم متشابه",
    duplicateReasonAnd: " و ",
    duplicateReasonSuffix: " مكرر",
    duplicateReasonGeneric: "مكرر",
    viewDuplicates: "عرض التكرارات", // Added translation
    statistics: "الإحصائيات", // Added translation
    actions: "الإجراءات", // Added translation
    notes: "ملاحظات", // Added translation
    confirmDeleteTitle: "تأكيد مسح جميع البيانات",
    confirmDeleteDesc: "هذا الإجراء لا يمكن التراجع عنه. لمسح جميع جهات الاتصال، يرجى كتابة '{confirmWord}' أدناه.",
    confirmWordDelete: "حذف",
  },
  en: {
    searchPlaceholder: "Search contacts...",
    advancedSearch: "Advanced Search",
    all: "All",
    modified: "Modified",
    recent: "Recent",
    duplicates: "Duplicates",
    nameAsc: "Name (A-Z)",
    nameDesc: "Name (Z-A)",
    modifiedDesc: "Recently Modified",
    modifiedAsc: "Oldest Modified",
    createdDesc: "Recently Added",
    createdAsc: "Oldest Added",
    cardView: "Card View",
    listView: "List View",
    name: "Name",
    phoneNumber: "Phone Number",
    email: "Email",
    organization: "Organization",
    fromDate: "From Date",
    toDate: "To Date",
    hasEmail: "Has Email",
    isModified: "Is Modified",
    clearFilters: "Clear Filters",
    creatingBackup: "Creating local backup on your device...", // Updated translation
    backupCreated: "Backup Created",
    backupDescription: "Your data has been successfully backed up.",
    fileTypeError: "File Type Error",
    fileTypeErrorDesc: "Please select a valid VCF file.",
    dropFileHere: "Drop VCF file here",
    dragFileHere: "Drag VCF file here or click to select",
    supportsVcf: "Supports .vcf files only",
    selectFile: "Select File",
    loading: "Loading...",
    addContact: "Add Contact",
    detectDuplicates: "Detect Duplicates",
    detecting: "Detecting...",
    loadedFile: "Loaded File:",
    duplicatesFound: "Duplicates Found",
    duplicatesFoundDesc: "Found {count} duplicate contact groups.",
    fileUploadedSuccess: "File Uploaded Successfully",
    fileUploadedSuccessDesc: "Loaded {count} contacts.",
    fileProcessingError: "File Processing Error",
    fileProcessingErrorDesc: "Could not parse VCF file. Ensure the file is valid and not corrupted.",
    contacts: "Contacts",
    of: "of",
    loadingContacts: "Loading and processing contacts...",
    noMatchingResults: "No matching results for search or filter",
    noContacts: "No contacts available",
    uploadOrAdd: "Upload a VCF file or add a new contact",
    adjustSearch: "Try adjusting your search or filters",
    duplicateContactsViewTitle: "Duplicate Contacts",
    duplicateContactsViewDesc:
      "Found {count} duplicate contact groups. You can review each group and edit or delete contacts as needed.",
    duplicateGroup: "Duplicate Group -",
    match: "Match",
    contactsCount: "Contacts",
    lastModified: "Last Modified:",
    keepThis: "Keep This",
    noDuplicates: "No Duplicate Contacts",
    allUnique: "All contacts are unique and contain no duplicates.",
    editContact: "Edit Contact",
    addNewContact: "Add New Contact",
    editContactDesc: "Edit the contact details.",
    addNewContactDesc: "Enter the new contact details.",
    undefined: "Undefined",
    cancel: "Cancel",
    saveChanges: "Save Changes",
    add: "Add",
    saving: "Saving...",
    incompleteData: "Incomplete Data",
    incompleteDataDesc: "At least a name or phone number must be entered.",
    contactUpdated: "Contact Updated",
    newContactAdded: "New Contact Added",
    contactDeleted: "Contact Deleted",
    noContactsToExport: "No Contacts to Export",
    noContactsToExportDesc: "Please load a file or add contacts.",
    fileExported: "File Exported",
    fileExportedDesc: "Exported {count} contacts.",
    allDataCleared: "All Data Cleared",
    backupRestored: "Backup Restored",
    backupRestoredDesc: "Restored {count} contacts.",
    noBackupFound: "No Backup Found",
    noBackupFoundDesc: "No saved backup found.",
    restoreError: "Restore Error",
    restoreErrorDesc: "Could not restore backup.",
    totalContacts: "Total Contacts",
    modifiedContacts: "Modified",
    recentContacts: "Recent (24h)",
    duplicateContacts: "Duplicates",
    export: "Export",
    restoreBackup: "Restore Backup",
    clearAllData: "Clear All Data",
    autoBackup: "Auto Backup",
    lastBackup: "Last Backup:",
    currentFile: "Current File",
    professionalVcfManager: "Professional VCF Manager",
    contactManagement: "Contact Management",
    edit: "Edit",
    delete: "Delete",
    phone: "📞",
    mail: "📧",
    organizationIcon: "🏢",
    lastModifiedIcon: "📅",
    detectionDate: "Detection Date:",
    matchConfidence: "Match Confidence:",
    manageDuplicateContacts: "Manage Duplicate Contacts",
    manageDuplicateContactsDesc: "Found {count} duplicate contact groups. Select the contact you want to keep.",
    duplicateReasonName: "Name",
    duplicateReasonPhoneNumber: "Phone Number",
    duplicateReasonEmail: "Email",
    duplicateReasonSimilarName: "Similar Name",
    duplicateReasonAnd: " and ",
    duplicateReasonSuffix: " Duplicates",
    duplicateReasonGeneric: "Duplicate",
    viewDuplicates: "View Duplicates", // Added translation
    statistics: "Statistics", // Added translation
    actions: "Actions", // Added translation
    notes: "Notes", // Added translation
    confirmDeleteTitle: "Confirm Data Deletion",
    confirmDeleteDesc: "This action cannot be undone. To clear all contacts, please type '{confirmWord}' below.",
    confirmWordDelete: "delete",
  },
}

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("locale") as Locale) || "ar"
    }
    return "ar"
  })

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr"
    localStorage.setItem("locale", locale)
  }, [locale])

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale)
  }

  const t = React.useCallback(
    (key: string, replacements?: Record<string, string | number>): string => {
      let text = translations[locale][key] || translations.en[key] || key // Fallback to English, then key itself
      if (replacements) {
        for (const [placeholder, value] of Object.entries(replacements)) {
          text = text.replace(`{${placeholder}}`, String(value))
        }
      }
      return text
    },
    [locale],
  )

  return <LanguageContext.Provider value={{ locale, setLocale, t }}>{children}</LanguageContext.Provider>
}

export const useLanguage = () => {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}

export type { Locale }
