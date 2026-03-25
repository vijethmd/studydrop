"use client";

import Image from "next/image";
import { Check, Copy, ExternalLink, ImageIcon, Pencil, Pin, Star, Trash2 } from "lucide-react";
import { useState } from "react";

import { useStudyDrop } from "@/components/providers/studydrop-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import type { Note } from "@/lib/types";
import { extractUrls, formatTimestamp } from "@/lib/utils";

function LinkPreview({ url }: { url: string }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="mt-3 flex items-center justify-between rounded-2xl border border-border bg-background/70 px-4 py-3 text-sm text-primary transition hover:bg-accent">
      <span className="truncate">{url}</span>
      <ExternalLink className="h-4 w-4 shrink-0" />
    </a>
  );
}

export function NoteCard({ note }: { note: Note }) {
  const { updateNote, deleteNote } = useStudyDrop();
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(note.content);
  const [reminderTitle, setReminderTitle] = useState(note.reminder_title ?? "");
  const [previewOpen, setPreviewOpen] = useState(false);
  const urls = extractUrls(note.content);

  async function handleSaveEdit() {
    const result = await updateNote(note.id, {
      content,
      reminder_title: reminderTitle || null,
      tags: note.tags
    });
    if (!result.error) setEditing(false);
  }

  async function copyNote() {
    await navigator.clipboard.writeText(note.content);
  }

  return (
    <>
      <div className="group ml-auto w-full max-w-[86%] animate-fade-in rounded-[22px_22px_8px_22px] border border-primary/15 bg-[linear-gradient(180deg,rgba(112,214,193,0.18),rgba(112,214,193,0.08))] px-3 py-2.5 shadow-soft sm:max-w-[74%]">
        <div className="mb-2 flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={note.type === "reminder" ? "bg-warning/15 text-warning" : "bg-accent"}>
              {note.type === "image" ? <ImageIcon className="mr-1 h-3.5 w-3.5" /> : null}
              {note.type}
            </Badge>
            {note.is_pinned ? <Badge className="bg-primary/10 text-primary">Pinned</Badge> : null}
            {note.is_favorite ? <Badge className="bg-warning/15 text-warning">Favorite</Badge> : null}
            {note.tags?.map((tag) => (
              <Badge key={tag} className="bg-background">
                {tag}
              </Badge>
            ))}
          </div>
          <div className="flex items-center gap-1 opacity-100 transition md:opacity-0 md:group-hover:opacity-100">
            <button className="rounded-full p-2 hover:bg-accent" onClick={() => updateNote(note.id, { is_pinned: !note.is_pinned })}>
              <Pin className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="rounded-full p-2 hover:bg-accent" onClick={() => updateNote(note.id, { is_favorite: !note.is_favorite })}>
              <Star className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="rounded-full p-2 hover:bg-accent" onClick={copyNote}>
              <Copy className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="rounded-full p-2 hover:bg-accent" onClick={() => setEditing(true)}>
              <Pencil className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="rounded-full p-2 hover:bg-danger/10" onClick={() => deleteNote(note.id)}>
              <Trash2 className="h-4 w-4 text-danger" />
            </button>
          </div>
        </div>

        {note.type === "reminder" ? (
          <div className="mb-2 rounded-[18px] bg-warning/10 px-3 py-2.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-foreground">{note.reminder_title ?? "Reminder"}</p>
                <p className="mt-1 text-sm text-muted-foreground">{note.reminder_datetime ? formatTimestamp(note.reminder_datetime) : "No due date"}</p>
              </div>
              <button
                className={`flex h-9 w-9 items-center justify-center rounded-full ${
                  note.reminder_status === "completed" ? "bg-success text-white" : "bg-background text-muted-foreground"
                }`}
                onClick={() =>
                  updateNote(note.id, {
                    reminder_status: note.reminder_status === "completed" ? "pending" : "completed"
                  })
                }
              >
                <Check className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : null}

        {note.attachment?.url ? (
          <button className="mb-2 block w-full overflow-hidden rounded-[18px]" onClick={() => setPreviewOpen(true)}>
            <Image src={note.attachment.url} alt={note.attachment.fileName} width={1200} height={800} className="h-auto w-full object-cover" />
          </button>
        ) : null}

        {note.attachment?.url && !note.content.trim() ? (
          <p className="mb-1 text-sm font-medium text-foreground">Image attachment</p>
        ) : null}

        {note.checklist_items?.length ? (
          <div className="mb-2 space-y-2 rounded-[18px] bg-background/70 px-3 py-2.5">
            {note.checklist_items.map((item) => (
              <label key={item.id} className="flex items-center gap-3 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() =>
                    updateNote(note.id, {
                      checklist_items: note.checklist_items?.map((current) =>
                        current.id === item.id ? { ...current, done: !current.done } : current
                      )
                    })
                  }
                />
                <span className={item.done ? "line-through text-muted-foreground" : ""}>{item.text}</span>
              </label>
            ))}
          </div>
        ) : null}

        {note.content.trim() ? <div className="note-content whitespace-pre-wrap text-[15px] leading-7 text-foreground">{note.content}</div> : null}

        {urls[0] ? <LinkPreview url={urls[0]} /> : null}

        <div className="mt-2 flex items-center justify-end gap-2 text-[11px] text-muted-foreground">
          <span>{formatTimestamp(note.created_at)}</span>
        </div>
      </div>

      <Modal open={editing} onClose={() => setEditing(false)} title="Edit Note" description="Update your saved item without leaving the chat flow.">
        <div className="space-y-4">
          {note.type === "reminder" ? (
            <Input placeholder="Reminder title" value={reminderTitle} onChange={(event) => setReminderTitle(event.target.value)} />
          ) : null}
          <Textarea rows={8} value={content} onChange={(event) => setContent(event.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>Save Changes</Button>
          </div>
        </div>
      </Modal>

      <Modal open={previewOpen} onClose={() => setPreviewOpen(false)} title={note.attachment?.fileName ?? "Attachment"}>
        {note.attachment?.url ? (
          <Image src={note.attachment.url} alt={note.attachment.fileName} width={1600} height={1200} className="h-auto w-full rounded-2xl object-contain" />
        ) : null}
      </Modal>
    </>
  );
}
