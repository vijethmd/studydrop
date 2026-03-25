import { clsx, type ClassValue } from "clsx";
import { format, formatDistanceToNow, isToday, isYesterday } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTimestamp(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (isToday(date)) return `Today • ${format(date, "p")}`;
  if (isYesterday(date)) return `Yesterday • ${format(date, "p")}`;
  return format(date, "MMM d • p");
}

export function formatRelative(value?: string | null) {
  if (!value) return "";
  return formatDistanceToNow(new Date(value), { addSuffix: true });
}

export function getInitials(name?: string | null) {
  if (!name) return "SD";
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function extractUrls(text: string) {
  const matches = text.match(/https?:\/\/[^\s]+/g);
  return matches ?? [];
}

export function extractTags(text: string) {
  const matches = text.match(/#[a-zA-Z0-9_-]+/g);
  return [...new Set((matches ?? []).map((tag) => tag.toLowerCase()))];
}

export function toTitleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
