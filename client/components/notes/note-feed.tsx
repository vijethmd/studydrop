"use client";

import { useMemo } from "react";

import { NoteCard } from "@/components/notes/note-card";
import { EmptyState } from "@/components/ui/empty-state";
import type { Note, NoteType } from "@/lib/types";

export function NoteFeed({
  notes,
  query = "",
  typeFilter = "all",
  remindersOnly = false
}: {
  notes: Note[];
  query?: string;
  typeFilter?: NoteType | "all";
  remindersOnly?: boolean;
}) {
  const filteredNotes = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return notes.filter((note) => {
      if (remindersOnly && note.type !== "reminder") return false;
      if (typeFilter !== "all" && note.type !== typeFilter) return false;
      if (!normalizedQuery) return true;

      const haystack = [note.content, note.reminder_title, ...(note.tags ?? []), note.attachment?.fileName]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [notes, query, remindersOnly, typeFilter]);

  if (!filteredNotes.length) {
    return (
      <EmptyState
        title="Nothing saved here yet"
        description="This folder is ready for quick notes, screenshots, reminders, and links. Use the composer below to drop your first item."
      />
    );
  }

  return (
    <div className="space-y-4">
      {filteredNotes.map((note) => (
        <NoteCard key={note.id} note={note} />
      ))}
    </div>
  );
}
