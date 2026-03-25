import { addMinutes, formatISO } from "date-fns";

import type { ChecklistItem, Note, NoteType } from "@/lib/types";
import { extractTags, extractUrls } from "@/lib/utils";

export function inferNoteType(content: string, hasFile = false, checklistItems?: ChecklistItem[]): NoteType {
  if (hasFile) return "image";
  if (checklistItems && checklistItems.length > 0) return "checklist";
  if (extractUrls(content).length > 0 && content.trim().length < 180) return "link";
  return "text";
}

export function sortNotes(notes: Note[]) {
  return [...notes].sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

export function buildDefaultReminderDate() {
  return formatISO(addMinutes(new Date(), 90), { representation: "complete" }).slice(0, 16);
}

export function normalizeTags(content: string, extraTags: string[] = []) {
  return [...new Set([...extractTags(content), ...extraTags.map((tag) => tag.toLowerCase())])];
}
