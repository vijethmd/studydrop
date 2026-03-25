"use client";

import Link from "next/link";
import { useMemo } from "react";

import { useStudyDrop } from "@/components/providers/studydrop-provider";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatTimestamp } from "@/lib/utils";

export function SearchResults() {
  const { folders, notes, searchFilters, setSearchFilters } = useStudyDrop();
  const toggleFilters: Array<{ key: "favoritesOnly" | "pinnedOnly" | "remindersOnly"; label: string }> = [
    { key: "favoritesOnly", label: "Favorites" },
    { key: "pinnedOnly", label: "Pinned" },
    { key: "remindersOnly", label: "Reminders only" }
  ];

  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const matchesQuery =
        !searchFilters.query ||
        [note.content, note.reminder_title, ...(note.tags ?? [])].join(" ").toLowerCase().includes(searchFilters.query.toLowerCase());
      const matchesFolder = searchFilters.folderId === "all" || note.folder_id === searchFilters.folderId;
      const matchesType = searchFilters.type === "all" || note.type === searchFilters.type;
      const matchesFavorite = !searchFilters.favoritesOnly || note.is_favorite;
      const matchesPinned = !searchFilters.pinnedOnly || note.is_pinned;
      const matchesReminder = !searchFilters.remindersOnly || note.type === "reminder";
      const matchesDate = !searchFilters.date || note.created_at.slice(0, 10) === searchFilters.date;

      return matchesQuery && matchesFolder && matchesType && matchesFavorite && matchesPinned && matchesReminder && matchesDate;
    });
  }, [notes, searchFilters]);

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="grid gap-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <Input
            placeholder="Search text, tags, reminder titles"
            value={searchFilters.query}
            onChange={(event) => setSearchFilters((current) => ({ ...current, query: event.target.value }))}
          />
          <Select value={searchFilters.folderId} onChange={(event) => setSearchFilters((current) => ({ ...current, folderId: event.target.value }))}>
            <option value="all">All folders</option>
            {folders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.name}
              </option>
            ))}
          </Select>
          <Select
            value={searchFilters.type}
            onChange={(event) =>
              setSearchFilters((current) => ({ ...current, type: event.target.value as typeof current.type }))
            }
          >
            <option value="all">All types</option>
            <option value="text">Text</option>
            <option value="reminder">Reminder</option>
            <option value="link">Link</option>
            <option value="image">Image</option>
            <option value="checklist">Checklist</option>
          </Select>
          <Input type="date" value={searchFilters.date} onChange={(event) => setSearchFilters((current) => ({ ...current, date: event.target.value }))} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {toggleFilters.map((item) => {
            const active = searchFilters[item.key];
            return (
              <button
                key={item.key}
                className={`rounded-full px-4 py-2 text-sm transition ${active ? "bg-primary text-primary-foreground" : "bg-accent text-foreground"}`}
                onClick={() =>
                  setSearchFilters((current) => ({
                    ...current,
                    [item.key]: !current[item.key]
                  }))
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </Card>

      {filteredNotes.length ? (
        <div className="space-y-3">
          {filteredNotes.map((note) => {
            const folder = folders.find((item) => item.id === note.folder_id);
            return (
              <Link key={note.id} href={`/folders/${note.folder_id}`}>
                <Card className="p-5 transition hover:-translate-y-0.5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm leading-7 text-foreground">{note.reminder_title ?? note.content}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Badge>{note.type}</Badge>
                        {folder ? <Badge className="bg-accent">{folder.name}</Badge> : null}
                        {note.tags?.map((tag) => (
                          <Badge key={tag} className="bg-background">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <p className="shrink-0 text-xs text-muted-foreground">{formatTimestamp(note.created_at)}</p>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState title="No search results" description="Try changing the query, note type, date, or folder filter to widen the search." />
      )}
    </div>
  );
}
