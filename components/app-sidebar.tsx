"use client"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  // useSidebar, // No longer needed for fixed sidebar actions
} from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { FileText, Users, Edit, Clock, Copy, Download, RefreshCw, Trash2 } from "lucide-react"
import type { Locale } from "@/contexts/language-context"
// import { cn } from "@/lib/utils" // cn is not used here anymore

interface AppSidebarProps {
  stats: { total: number; modified: number; recent: number; duplicates: number }
  onClearData: () => void
  onExport: () => void
  onRestoreBackup: () => void
  fileName: string
  displayedContactsCount: number
  autoBackupEnabled: boolean
  onToggleAutoBackup: (enabled: boolean) => void
  lastBackupTime: number
  t: (key: string, replacements?: Record<string, string | number>) => string
  locale: Locale
}

export function AppSidebar({
  stats,
  onClearData,
  onExport,
  onRestoreBackup,
  fileName,
  displayedContactsCount,
  autoBackupEnabled,
  onToggleAutoBackup,
  lastBackupTime,
  t,
  locale,
}: AppSidebarProps) {
  // const { toggleSidebar } = useSidebar() // No longer needed for fixed sidebar

  return (
    <Sidebar
      side={locale === "ar" ? "right" : "left"}
      collapsible="none" // Make the sidebar fixed and non-collapsible
      className="data-[state=collapsed]:border-transparent" // This class is now mostly decorative for fixed sidebar
    >
      <SidebarHeader className="border-b border-border">
        <div className="flex items-center gap-2 px-4 py-3">
          <FileText className="h-6 w-6 text-primary" />
          <div>
            <h1 className="font-bold text-lg">{t("professionalVcfManager")}</h1>
            <p className="text-xs text-muted-foreground">{t("contactManagement")}</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{t("statistics")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="px-3 py-2 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  {t("totalContacts")}
                </span>
                <Badge variant="secondary">{stats.total}</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <Edit className="h-4 w-4" />
                  {t("modifiedContacts")}
                </span>
                <Badge variant="outline">{stats.modified}</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {t("recentContacts")}
                </span>
                <Badge variant="outline">{stats.recent}</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <Copy className="h-4 w-4" />
                  {t("duplicateContacts")}
                </span>
                <Badge variant="destructive">{stats.duplicates}</Badge>
              </div>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>{t("actions")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => {
                    onExport()
                    // toggleSidebar() // Removed toggle
                  }}
                  disabled={displayedContactsCount === 0}
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {t("export")} ({displayedContactsCount})
                  </span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => {
                    onRestoreBackup()
                    // toggleSidebar() // Removed toggle
                  }}
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>{t("restoreBackup")}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => {
                    onClearData()
                    // toggleSidebar() // Removed toggle
                  }}
                  disabled={stats.total === 0}
                >
                  <Trash2 className="h-4 w-4" />
                  <span>{t("clearAllData")}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>{t("autoBackup")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="px-3 py-2 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">{t("autoBackup")}</span>
                <Switch checked={autoBackupEnabled} onCheckedChange={onToggleAutoBackup} />
              </div>
              {lastBackupTime > 0 && (
                <div className="text-xs text-muted-foreground">
                  {t("lastBackup")} {new Date(lastBackupTime).toLocaleString("en-US")}
                </div>
              )}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>

        {fileName && (
          <SidebarGroup>
            <SidebarGroupLabel>{t("currentFile")}</SidebarGroupLabel>
            <SidebarGroupContent>
              <div className="px-3 py-2">
                <p className="text-xs text-muted-foreground break-all">{fileName}</p>
              </div>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-border">
        <div className="px-4 py-3 text-center">
          <p className="text-xs text-muted-foreground">{t("professionalVcfManager")}</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
