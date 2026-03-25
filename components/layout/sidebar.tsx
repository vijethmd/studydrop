"use client";

import { Archive, ChevronLeft, ChevronRight, FolderPlus, Home, LogOut, Search, Settings, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { useStudyDrop } from "@/components/providers/studydrop-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { APP_NAME } from "@/lib/constants";
import { getInitials } from "@/lib/utils";

export function Sidebar({
  mobileOpen,
  onClose,
  collapsed = false,
  onToggleCollapse
}: {
  mobileOpen: boolean;
  onClose: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, folders, createFolder, signOut } = useStudyDrop();
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [folderColor, setFolderColor] = useState("#4C9B8B");
  const [folderError, setFolderError] = useState<string | null>(null);
  const [creatingFolder, setCreatingFolder] = useState(false);

  const navigation = useMemo(
    () => [
      { href: "/dashboard", label: "Dashboard", icon: Home },
      { href: "/search", label: "Search", icon: Search },
      { href: "/settings", label: "Settings", icon: Settings }
    ],
    []
  );

  async function handleCreateFolder() {
    if (!folderName.trim()) {
      setFolderError("Please enter a folder name.");
      return;
    }
    setCreatingFolder(true);
    setFolderError(null);
    const result = await createFolder({ name: folderName.trim(), color: folderColor });
    setCreatingFolder(false);
    if (!result.error) {
      setFolderName("");
      setFolderModalOpen(false);
      return;
    }
    setFolderError(result.error ?? "Could not create folder.");
  }

  return (
    <>
      {mobileOpen ? <div className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={onClose} /> : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 transform border-r border-border bg-background/95 p-4 backdrop-blur-xl transition lg:static lg:h-screen lg:translate-x-0 ${
          collapsed ? "lg:w-[96px]" : "lg:w-[300px]"
        } ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col gap-4">
          <div className="flex items-center justify-between rounded-[28px] border border-border bg-card p-4 shadow-soft">
            <div>
              {!collapsed ? <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">Focused notes</p> : null}
              <h2 className={`font-semibold text-foreground ${collapsed ? "text-base" : "mt-1 text-2xl"}`}>{collapsed ? "SD" : APP_NAME}</h2>
            </div>
            <div className="flex items-center gap-1">
              <button className="rounded-full p-2 hover:bg-accent lg:hidden" onClick={onClose}>
                <X className="h-5 w-5" />
              </button>
              <button className="hidden rounded-full p-2 hover:bg-accent lg:inline-flex" onClick={onToggleCollapse}>
                {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <Card className="p-3">
            <div className={`mb-3 flex ${collapsed ? "justify-center" : "items-center gap-3"}`}>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-sm font-semibold text-primary">
                {getInitials(profile?.full_name)}
              </div>
              {!collapsed ? (
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{profile?.full_name ?? "StudyDrop User"}</p>
                  <p className="truncate text-sm text-muted-foreground">{profile?.email ?? "No email loaded"}</p>
                </div>
              ) : null}
            </div>
            <Button
              className="w-full justify-center gap-2"
              variant="secondary"
              onClick={() => {
                setFolderError(null);
                setFolderModalOpen(true);
              }}
            >
              <FolderPlus className="h-4 w-4" />
              {!collapsed ? "New Folder" : null}
            </Button>
          </Card>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center ${collapsed ? "justify-center" : "gap-3"} rounded-2xl px-4 py-3 text-sm font-medium transition ${
                    active ? "bg-primary text-primary-foreground shadow-soft" : "text-foreground hover:bg-accent"
                  }`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className="h-4 w-4" />
                  {!collapsed ? item.label : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex min-h-0 flex-1 flex-col rounded-[28px] border border-border bg-card p-3 shadow-soft">
            <div className={`mb-3 flex items-center ${collapsed ? "justify-center" : "justify-between"} px-2`}>
              {!collapsed ? (
                <div>
                  <p className="text-sm font-semibold text-foreground">Subjects</p>
                  <p className="text-xs text-muted-foreground">Your note spaces</p>
                </div>
              ) : null}
              <Archive className="h-4 w-4 text-muted-foreground" />
            </div>

            <div className="space-y-2 overflow-y-auto pr-1">
              {folders.map((folder) => {
                const active = pathname === `/folders/${folder.id}`;
                return (
                  <button
                    key={folder.id}
                    className={`flex w-full items-center ${collapsed ? "justify-center" : "gap-3"} rounded-2xl px-3 py-3 text-left transition ${
                      active ? "bg-accent" : "hover:bg-accent/70"
                    }`}
                    onClick={() => {
                      router.push(`/folders/${folder.id}`);
                      onClose();
                    }}
                    title={collapsed ? folder.name : undefined}
                  >
                    <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: folder.color }} />
                    {!collapsed ? (
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{folder.name}</p>
                        <p className="text-xs text-muted-foreground">Open folder</p>
                      </div>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <Button
            className="w-full justify-center gap-2"
            variant="ghost"
            onClick={async () => {
              await signOut();
              router.push("/auth");
            }}
          >
            <LogOut className="h-4 w-4" />
            {!collapsed ? "Sign Out" : null}
          </Button>
        </div>
      </aside>

      <Modal
        open={folderModalOpen}
        onClose={() => setFolderModalOpen(false)}
        title="Create Subject Folder"
        description="Make a clean space for notes, screenshots, and reminders."
      >
        <div className="space-y-4">
          <Input
            placeholder="Folder name"
            value={folderName}
            onChange={(event) => {
              setFolderName(event.target.value);
              if (folderError) setFolderError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void handleCreateFolder();
              }
            }}
          />
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">Accent color</label>
            <Input type="color" className="h-14 p-2" value={folderColor} onChange={(event) => setFolderColor(event.target.value)} />
          </div>
          {folderError ? <p className="rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">{folderError}</p> : null}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setFolderModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateFolder} disabled={creatingFolder || !folderName.trim()}>
              {creatingFolder ? "Creating..." : "Create Folder"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
