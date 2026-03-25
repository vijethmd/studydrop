"use client";

import { Filter, FolderPen, MoreVertical, Search, Trash } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { NoteComposer } from "@/components/notes/note-composer";
import { NoteFeed } from "@/components/notes/note-feed";
import { useStudyDrop } from "@/components/providers/studydrop-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import type { NoteType } from "@/lib/types";

export function FolderView({ folderId }: { folderId: string }) {
  const router = useRouter();
  const { folders, notes, renameFolder, deleteFolder } = useStudyDrop();
  const [typeFilter, setTypeFilter] = useState<NoteType | "all">("all");
  const [remindersOnly, setRemindersOnly] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const menuRef = useRef<HTMLDivElement | null>(null);

  const folder = useMemo(() => folders.find((item) => item.id === folderId), [folderId, folders]);
  const folderNotes = useMemo(() => notes.filter((note) => note.folder_id === folderId), [folderId, notes]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  if (!folder) {
    return <Card className="p-8 text-sm text-muted-foreground">This folder could not be found.</Card>;
  }

  async function handleRename() {
    if (!folder) return;
    if (!folderName.trim()) return;
    const result = await renameFolder(folder.id, folderName.trim());
    if (!result.error) {
      setRenameOpen(false);
      setFolderName("");
    }
  }

  async function handleDelete() {
    if (!folder) return;
    const confirmed = window.confirm(`Delete ${folder.name}? Notes inside it will be moved to trash.`);
    if (!confirmed) return;
    const result = await deleteFolder(folder.id);
    if (!result.error) router.push("/dashboard");
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <Card className="sticky top-4 z-20 overflow-visible border-border/70 bg-background/92 px-4 py-4 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="min-w-0 shrink-0">
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: folder.color }} />
              <div className="min-w-0">
                <h2 className="truncate text-2xl font-semibold text-foreground">{folder.name}</h2>
                <p className="truncate text-sm text-muted-foreground">
                  {folderNotes.length} saved items{typeFilter !== "all" || remindersOnly || query ? " • filters applied" : ""}
                </p>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-[24px] border border-border bg-card px-4 py-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              className="border-0 bg-transparent p-0"
              placeholder={`Search inside ${folder.name}`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="relative shrink-0" ref={menuRef}>
            <button
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-accent"
              onClick={() => setMenuOpen((current) => !current)}
              aria-label="Folder options"
            >
              <MoreVertical className="h-5 w-5" />
            </button>

            {menuOpen ? (
              <div className="absolute right-0 top-14 z-30 w-72 rounded-[24px] border border-border bg-card p-3 shadow-float">
                <div className="mb-3 flex items-center gap-2 px-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm font-semibold text-foreground">Filters & actions</p>
                </div>

                <div className="space-y-3 rounded-[20px] bg-background/60 p-3">
                  <Select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as NoteType | "all")}>
                    <option value="all">All types</option>
                    <option value="text">Text</option>
                    <option value="reminder">Reminders</option>
                    <option value="link">Links</option>
                    <option value="image">Images</option>
                    <option value="checklist">Checklists</option>
                  </Select>

                  <label className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground">
                    Reminders only
                    <input type="checkbox" checked={remindersOnly} onChange={(event) => setRemindersOnly(event.target.checked)} />
                  </label>
                </div>

                <div className="mt-3 space-y-2">
                  <Button
                    variant="ghost"
                    className="w-full justify-start rounded-2xl"
                    onClick={() => {
                      setMenuOpen(false);
                      setRenameOpen(true);
                    }}
                  >
                    <FolderPen className="mr-2 h-4 w-4" />
                    Rename folder
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full justify-start rounded-2xl text-danger hover:bg-danger/10"
                    onClick={() => {
                      setMenuOpen(false);
                      void handleDelete();
                    }}
                  >
                    <Trash className="mr-2 h-4 w-4" />
                    Delete folder
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </Card>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          <NoteFeed notes={folderNotes} query={query} remindersOnly={remindersOnly} typeFilter={typeFilter} />
        </div>

        <NoteComposer activeFolder={folder} />
      </div>

      <Modal
        open={renameOpen}
        onClose={() => setRenameOpen(false)}
        title="Rename Folder"
        description="Keep the subject name clear and easy to scan."
      >
        <div className="space-y-4">
          <Input placeholder={folder.name} value={folderName} onChange={(event) => setFolderName(event.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setRenameOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRename}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
