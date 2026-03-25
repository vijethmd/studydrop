"use client";

import { ImagePlus, Link2, ListTodo, Pin, SendHorizonal, TextCursorInput, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useStudyDrop } from "@/components/providers/studydrop-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { buildDefaultReminderDate } from "@/lib/note-utils";
import type { ChecklistItem, Folder, NoteType, ReminderPriority } from "@/lib/types";

function makeChecklistItem(text = ""): ChecklistItem {
  return { id: crypto.randomUUID(), text, done: false };
}

const composerTypes = [
  { label: "Text", value: "text", icon: TextCursorInput },
  { label: "Reminder", value: "reminder", icon: Pin },
  { label: "Link", value: "link", icon: Link2 },
  { label: "Image", value: "image", icon: ImagePlus },
  { label: "Checklist", value: "checklist", icon: ListTodo }
] as const;

export function NoteComposer({ activeFolder }: { activeFolder: Folder }) {
  const { saveNote } = useStudyDrop();
  const [content, setContent] = useState("");
  const [type, setType] = useState<NoteType>("text");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [reminderTitle, setReminderTitle] = useState("");
  const [reminderDatetime, setReminderDatetime] = useState(buildDefaultReminderDate());
  const [reminderPriority, setReminderPriority] = useState<ReminderPriority>("medium");
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([makeChecklistItem()]);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const draftKey = `studydrop-draft-${activeFolder.id}`;
  const activeTypeConfig = composerTypes.find((option) => option.value === type) ?? composerTypes[0];

  useEffect(() => {
    const savedDraft = window.localStorage.getItem(draftKey);
    if (savedDraft) setContent(savedDraft);
  }, [draftKey]);

  useEffect(() => {
    window.localStorage.setItem(draftKey, content);
  }, [content, draftKey]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "0px";
    const nextHeight = Math.min(textarea.scrollHeight, 180);
    textarea.style.height = `${nextHeight}px`;
  }, [content]);

  useEffect(() => {
    function handleKeydown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "n" && !event.metaKey && !event.ctrlKey) {
        const target = event.target as HTMLElement | null;
        const interactiveTag = target?.tagName?.toLowerCase();
        if (interactiveTag !== "input" && interactiveTag !== "textarea") {
          event.preventDefault();
          textareaRef.current?.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, []);

  useEffect(() => {
    function handlePaste(event: ClipboardEvent) {
      const items = event.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const pastedFile = item.getAsFile();
          if (pastedFile) {
            setFile(new File([pastedFile], `clipboard-${Date.now()}.png`, { type: pastedFile.type }));
            setType("image");
          }
          break;
        }
      }
    }

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

  async function handleSave() {
    if (!content.trim() && !file && !(type === "checklist" && checklistItems.some((item) => item.text.trim()))) return;

    setSubmitting(true);
    const result = await saveNote({
      content: content.trim(),
      folderId: activeFolder.id,
      type,
      reminderTitle,
      reminderDatetime: type === "reminder" ? reminderDatetime : undefined,
      reminderPriority: type === "reminder" ? reminderPriority : undefined,
      checklistItems: type === "checklist" ? checklistItems.filter((item) => item.text.trim()) : undefined,
      file
    });
    setSubmitting(false);

    if (!result.error) {
      setContent("");
      window.localStorage.removeItem(draftKey);
      setFile(null);
      setType("text");
      setReminderTitle("");
      setReminderDatetime(buildDefaultReminderDate());
      setReminderPriority("medium");
      setChecklistItems([makeChecklistItem()]);
      textareaRef.current?.focus();
    }
  }

  return (
    <Card className={`sticky bottom-0 z-20 mt-3 overflow-hidden rounded-[30px] border-primary/20 bg-card/95 p-0 backdrop-blur-xl transition ${dragging ? "ring-2 ring-primary/30" : ""}`}>
      <div
        className="space-y-3 p-4"
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const droppedFile = event.dataTransfer.files?.[0];
          if (droppedFile?.type.startsWith("image/")) {
            setFile(droppedFile);
            setType("image");
          }
        }}
      >
        {type === "reminder" ? (
          <div className="grid gap-3 md:grid-cols-3">
            <Input placeholder="Reminder title" value={reminderTitle} onChange={(event) => setReminderTitle(event.target.value)} />
            <Input type="datetime-local" value={reminderDatetime} onChange={(event) => setReminderDatetime(event.target.value)} />
            <Select value={reminderPriority} onChange={(event) => setReminderPriority(event.target.value as ReminderPriority)}>
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
            </Select>
          </div>
        ) : null}

        {type === "checklist" ? (
          <div className="space-y-2 rounded-[24px] bg-background/65 p-3">
            {checklistItems.map((item, index) => (
              <div key={item.id} className="flex items-center gap-2">
                <ListTodo className="h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={`Checklist item ${index + 1}`}
                  value={item.text}
                  onChange={(event) =>
                    setChecklistItems((current) =>
                      current.map((entry) => (entry.id === item.id ? { ...entry, text: event.target.value } : entry))
                    )
                  }
                />
              </div>
            ))}
            <Button variant="ghost" className="px-0" onClick={() => setChecklistItems((current) => [...current, makeChecklistItem()])}>
              Add checklist item
            </Button>
          </div>
        ) : null}

        <div className="flex items-end gap-3 rounded-[28px] border border-border/70 bg-background/70 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              const selected = event.target.files?.[0] ?? null;
              setFile(selected);
              if (selected) setType("image");
            }}
          />

          <Select
            className="w-[152px] shrink-0 rounded-full border-0 bg-accent/80 px-4 py-2 text-sm font-semibold"
            value={type}
            onChange={(event) => setType(event.target.value as NoteType)}
          >
            {composerTypes.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>

          <div className="flex min-w-0 flex-1 items-end gap-2">
            <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/75 text-foreground">
              <activeTypeConfig.icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1 py-1">
              <Textarea
                ref={textareaRef}
                rows={1}
                className="max-h-[160px] min-h-0 resize-none overflow-y-auto border-0 bg-transparent px-1 py-1 text-[15px] leading-6 shadow-none focus:border-0"
                placeholder={`Message yourself in ${activeFolder.name}...`}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void handleSave();
                  }
                }}
              />
            </div>
          </div>

          <Button variant="ghost" className="h-11 w-11 rounded-full p-0" type="button" onClick={() => fileInputRef.current?.click()}>
            <ImagePlus className="h-5 w-5" />
          </Button>

          <Button className="h-11 rounded-full px-4" onClick={handleSave} disabled={submitting}>
            <SendHorizonal className="h-4 w-4" />
          </Button>
        </div>

        {file ? (
          <div className="flex items-center justify-between rounded-2xl bg-accent px-4 py-3 text-sm text-foreground">
            <div className="flex items-center gap-2">
              <ImagePlus className="h-4 w-4 text-primary" />
              <span>{file.name}</span>
            </div>
            <button className="rounded-full p-1 hover:bg-background" onClick={() => setFile(null)} type="button">
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-muted-foreground">
          <span>{activeTypeConfig.label} mode</span>
          <span>Enter to save • Shift+Enter newline • Paste or drop screenshots</span>
        </div>
      </div>
    </Card>
  );
}
