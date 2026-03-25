export type NoteType = "text" | "reminder" | "link" | "image" | "checklist";
export type ReminderPriority = "low" | "medium" | "high";
export type ReminderStatus = "pending" | "completed";
export type ThemeMode = "light" | "dark";

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Folder {
  id: string;
  user_id: string;
  name: string;
  color: string;
  icon: string | null;
  archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface NoteAttachment {
  path: string;
  url: string;
  mimeType: string;
  fileName: string;
  width?: number | null;
  height?: number | null;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Note {
  id: string;
  user_id: string;
  folder_id: string;
  type: NoteType;
  content: string;
  attachment: NoteAttachment | null;
  reminder_title: string | null;
  reminder_datetime: string | null;
  reminder_priority: ReminderPriority | null;
  reminder_status: ReminderStatus | null;
  checklist_items: ChecklistItem[] | null;
  tags: string[];
  is_pinned: boolean;
  is_favorite: boolean;
  is_archived: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface NoteComposerValue {
  content: string;
  folderId: string;
  type: NoteType;
  reminderTitle?: string;
  reminderDatetime?: string;
  reminderPriority?: ReminderPriority;
  checklistItems?: ChecklistItem[];
  file?: File | null;
}

export interface SearchFilters {
  query: string;
  folderId: string | "all";
  type: NoteType | "all";
  favoritesOnly: boolean;
  pinnedOnly: boolean;
  remindersOnly: boolean;
  date: string;
}
