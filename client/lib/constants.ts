import { BookOpen, Brain, FolderKanban, Globe, Laptop, Network, Sigma, UserRound } from "lucide-react";

export const APP_NAME = "StudyDrop";

export const DEFAULT_FOLDERS = [
  { name: "OS", color: "#4C9B8B", icon: Laptop },
  { name: "DBMS", color: "#E5A86A", icon: FolderKanban },
  { name: "CN", color: "#5F7ADB", icon: Network },
  { name: "AI", color: "#D46A8B", icon: Brain },
  { name: "Maths", color: "#6DAA5C", icon: Sigma },
  { name: "Projects", color: "#2C8C99", icon: BookOpen },
  { name: "Personal", color: "#8C6BCB", icon: UserRound }
];

export const NOTE_TYPE_LABELS = {
  text: "Text",
  reminder: "Reminder",
  link: "Link",
  image: "Image",
  checklist: "Checklist"
} as const;

export const PRIORITIES = ["low", "medium", "high"] as const;

export const FILTER_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Text", value: "text" },
  { label: "Reminder", value: "reminder" },
  { label: "Link", value: "link" },
  { label: "Image", value: "image" },
  { label: "Checklist", value: "checklist" }
];

export const SAMPLE_LINKS = [
  "https://developer.mozilla.org",
  "https://supabase.com/docs",
  "https://nextjs.org/docs",
  "https://react.dev"
];
