"use client";

import { ArrowRight, Clock3, FolderOpen, Pin, Stars } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { useStudyDrop } from "@/components/providers/studydrop-provider";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatRelative, formatTimestamp } from "@/lib/utils";

export function DashboardOverview() {
  const { folders, notes, loading } = useStudyDrop();

  const recentFolders = useMemo(() => folders.slice(0, 4), [folders]);
  const recentNotes = useMemo(() => notes.slice(0, 5), [notes]);
  const pendingReminders = useMemo(
    () => notes.filter((note) => note.type === "reminder" && note.reminder_status === "pending").slice(0, 5),
    [notes]
  );
  const pinnedNotes = useMemo(() => notes.filter((note) => note.is_pinned).slice(0, 4), [notes]);

  if (!loading && folders.length === 0) {
    return (
      <EmptyState
        title="Create your first subject folder"
        description="Your workspace starts empty now. Create a subject from the sidebar, then start dropping notes, screenshots, and reminders into it."
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <Card className="overflow-hidden p-6">
          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <Badge className="mb-4 bg-primary/10 text-primary">Fast Capture</Badge>
              <h2 className="text-4xl font-semibold leading-tight text-foreground">Your self-chat for notes, built for focus instead of distraction.</h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
                Save ideas, deadlines, links, screenshots, and checklists in a few seconds. Everything stays organized by subject and easy to find later.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={folders[0] ? `/folders/${folders[0].id}` : "/dashboard"} className="inline-flex">
                  <Badge className="gap-2 bg-accent px-4 py-2 text-sm">
                    Open latest folder
                    <ArrowRight className="h-4 w-4" />
                  </Badge>
                </Link>
              </div>
            </div>

            <div className="grid gap-3">
              {[
                { label: "Folders", value: folders.length, icon: FolderOpen },
                { label: "Pinned", value: pinnedNotes.length, icon: Pin },
                { label: "Pending reminders", value: pendingReminders.length, icon: Clock3 }
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="rounded-[26px] bg-accent/65 p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <p className="mt-3 text-3xl font-semibold text-foreground">{stat.value}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center gap-2">
            <Stars className="h-5 w-5 text-warning" />
            <h3 className="text-lg font-semibold text-foreground">Pinned Notes</h3>
          </div>
          <div className="space-y-3">
            {pinnedNotes.length ? (
              pinnedNotes.map((note) => (
                <Link key={note.id} href={`/folders/${note.folder_id}`} className="block rounded-2xl bg-accent/60 p-4 transition hover:bg-accent">
                  <p className="line-clamp-2 text-sm leading-6 text-foreground">{note.reminder_title ?? note.content}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{formatRelative(note.created_at)}</p>
                </Link>
              ))
            ) : (
              <p className="text-sm leading-6 text-muted-foreground">Pinned notes show up here so your most important items stay easy to reopen.</p>
            )}
          </div>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card className="p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Recent Folders</h3>
              <p className="text-sm text-muted-foreground">Jump back into your subjects.</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {recentFolders.map((folder) => (
              <Link key={folder.id} href={`/folders/${folder.id}`} className="rounded-[24px] border border-border bg-background/70 p-4 transition hover:-translate-y-0.5 hover:shadow-soft">
                <div className="mb-3 h-3.5 w-3.5 rounded-full" style={{ backgroundColor: folder.color }} />
                <p className="font-semibold text-foreground">{folder.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{notes.filter((note) => note.folder_id === folder.id).length} saved items</p>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-5">
            <h3 className="text-lg font-semibold text-foreground">Pending Reminders</h3>
            <p className="text-sm text-muted-foreground">Stay on top of deadlines without clutter.</p>
          </div>
          <div className="space-y-3">
            {pendingReminders.length ? (
              pendingReminders.map((reminder) => (
                <Link key={reminder.id} href={`/folders/${reminder.folder_id}`} className="block rounded-[24px] bg-accent/60 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">{reminder.reminder_title ?? "Reminder"}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{reminder.content}</p>
                    </div>
                    <Badge className="bg-warning/15 text-warning">{reminder.reminder_priority ?? "medium"}</Badge>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">{formatTimestamp(reminder.reminder_datetime)}</p>
                </Link>
              ))
            ) : (
              <p className="text-sm leading-6 text-muted-foreground">No reminders pending. Add one from any folder to keep important tasks visible.</p>
            )}
          </div>
        </Card>
      </section>

      <section>
        <Card className="p-6">
          <div className="mb-5">
            <h3 className="text-lg font-semibold text-foreground">Recent Notes</h3>
            <p className="text-sm text-muted-foreground">Latest saved content across all folders.</p>
          </div>
          <div className="space-y-3">
            {recentNotes.map((note) => (
              <Link key={note.id} href={`/folders/${note.folder_id}`} className="flex items-start justify-between gap-4 rounded-[24px] bg-background/70 p-4 transition hover:bg-accent/60">
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm leading-6 text-foreground">{note.reminder_title ?? note.content}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{formatTimestamp(note.created_at)}</p>
                </div>
                <Badge>{note.type}</Badge>
              </Link>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}
