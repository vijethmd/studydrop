"use client";

import { type Session, type User } from "@supabase/supabase-js";
import { createContext, type Dispatch, type SetStateAction, useContext, useEffect, useMemo, useRef, useState } from "react";

import { inferNoteType, normalizeTags, sortNotes } from "@/lib/note-utils";
import { hasSupabaseEnv, supabase } from "@/lib/supabase/client";
import type { Folder, Note, NoteAttachment, NoteComposerValue, Profile, ReminderPriority, SearchFilters } from "@/lib/types";

interface StudyDropContextValue {
  authReady: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  folders: Folder[];
  notes: Note[];
  searchFilters: SearchFilters;
  setSearchFilters: Dispatch<SetStateAction<SearchFilters>>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  refreshWorkspace: (userId?: string) => Promise<void>;
  createFolder: (input: { name: string; color: string; icon?: string | null }) => Promise<{ error?: string }>;
  renameFolder: (folderId: string, name: string) => Promise<{ error?: string }>;
  deleteFolder: (folderId: string) => Promise<{ error?: string }>;
  saveNote: (value: NoteComposerValue) => Promise<{ error?: string }>;
  updateNote: (noteId: string, patch: Partial<Note>) => Promise<{ error?: string }>;
  deleteNote: (noteId: string) => Promise<{ error?: string }>;
  restoreNote: (noteId: string) => Promise<{ error?: string }>;
  uploadAttachment: (file: File, folderId: string) => Promise<{ attachment?: NoteAttachment; error?: string }>;
  exportNotes: () => string;
}

const defaultFilters: SearchFilters = {
  query: "",
  folderId: "all",
  type: "all",
  favoritesOnly: false,
  pinnedOnly: false,
  remindersOnly: false,
  date: ""
};

const StudyDropContext = createContext<StudyDropContextValue | null>(null);

function ensureSupabase() {
  if (!supabase) {
    throw new Error("Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }
  return supabase;
}

export function StudyDropProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>(defaultFilters);
  const initializedRef = useRef(false);

  const user = session?.user ?? null;

  async function ensureProfileAndStarterData(activeUser: User) {
    const client = ensureSupabase();
    const { data: existingProfile } = await client.from("profiles").select("*").eq("id", activeUser.id).maybeSingle();

    if (!existingProfile) {
      await client.from("profiles").insert({
        id: activeUser.id,
        full_name: activeUser.user_metadata.full_name ?? activeUser.email?.split("@")[0] ?? "StudyDrop User",
        email: activeUser.email,
        avatar_url: activeUser.user_metadata.avatar_url ?? null
      });
    }
  }

  async function refreshWorkspace(userId = user?.id) {
    if (!userId || !hasSupabaseEnv()) {
      setFolders([]);
      setNotes([]);
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const client = ensureSupabase();
    const [{ data: profileRow }, { data: folderRows }, { data: noteRows }] = await Promise.all([
      client.from("profiles").select("*").eq("id", userId).maybeSingle(),
      client.from("folders").select("*").eq("user_id", userId).eq("archived", false).order("created_at"),
      client.from("notes").select("*").eq("user_id", userId).is("deleted_at", null).eq("is_archived", false).order("created_at", { ascending: false })
    ]);

    setProfile((profileRow as Profile | null) ?? null);
    setFolders((folderRows as Folder[] | null) ?? []);
    setNotes(sortNotes((noteRows as Note[] | null) ?? []));
    setLoading(false);
  }

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      setLoading(false);
      return;
    }
    const client = supabase;

    if (initializedRef.current) return;
    initializedRef.current = true;

    let mounted = true;

    const bootstrap = async () => {
      const { data } = await client.auth.getSession();
      if (!mounted) return;
      setSession(data.session);
      if (data.session?.user) {
        await ensureProfileAndStarterData(data.session.user);
        if (!mounted) return;
        await refreshWorkspace(data.session.user.id);
      } else {
        setLoading(false);
      }
      if (mounted) setAuthReady(true);
    };

    void bootstrap();

    const {
      data: { subscription }
    } = client.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (nextSession?.user) {
        await ensureProfileAndStarterData(nextSession.user);
        if (!mounted) return;
        await refreshWorkspace(nextSession.user.id);
      } else {
        setProfile(null);
        setFolders([]);
        setNotes([]);
        setLoading(false);
      }
      if (mounted) setAuthReady(true);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signIn(email: string, password: string) {
    try {
      const client = ensureSupabase();
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      return {};
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Could not sign in." };
    }
  }

  async function signUp(email: string, password: string, fullName: string) {
    try {
      const client = ensureSupabase();
      const { error } = await client.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName
          }
        }
      });
      if (error) return { error: error.message };
      return {};
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Could not sign up." };
    }
  }

  async function signInWithGoogle() {
    try {
      const client = ensureSupabase();
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth`
        }
      });
      if (error) return { error: error.message };
      return {};
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Google sign-in failed." };
    }
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
  }

  async function createFolder(input: { name: string; color: string; icon?: string | null }) {
    if (!user) return { error: "Please sign in first." };
    try {
      const client = ensureSupabase();
      const { data, error } = await client.from("folders").insert({
        user_id: user.id,
        name: input.name,
        color: input.color,
        icon: input.icon ?? null,
        archived: false
      }).select("*").single();
      if (error) return { error: error.message };
      if (data) {
        setFolders((current) => [...current, data as Folder]);
      }
      await refreshWorkspace(user.id);
      return {};
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Could not create folder." };
    }
  }

  async function renameFolder(folderId: string, name: string) {
    try {
      const client = ensureSupabase();
      const { error } = await client.from("folders").update({ name }).eq("id", folderId);
      if (error) return { error: error.message };
      await refreshWorkspace();
      return {};
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Could not rename folder." };
    }
  }

  async function deleteFolder(folderId: string) {
    try {
      const client = ensureSupabase();
      const { error: notesError } = await client.from("notes").update({ deleted_at: new Date().toISOString() }).eq("folder_id", folderId);
      if (notesError) return { error: notesError.message };
      const { error } = await client.from("folders").delete().eq("id", folderId);
      if (error) return { error: error.message };
      await refreshWorkspace();
      return {};
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Could not delete folder." };
    }
  }

  async function uploadAttachment(file: File, folderId: string) {
    if (!user) return { error: "Please sign in first." };
    try {
      const client = ensureSupabase();
      const ext = file.name.split(".").pop() ?? "png";
      const path = `${user.id}/${folderId}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
      const { error } = await client.storage.from("note-attachments").upload(path, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false
      });
      if (error) return { error: error.message };
      const { data } = client.storage.from("note-attachments").getPublicUrl(path);
      return {
        attachment: {
          path,
          url: data.publicUrl,
          mimeType: file.type,
          fileName: file.name
        }
      };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Upload failed." };
    }
  }

  async function saveNote(value: NoteComposerValue) {
    if (!user) return { error: "Please sign in first." };
    try {
      const client = ensureSupabase();
      let attachment: NoteAttachment | null = null;

      if (value.file) {
        const uploadResult = await uploadAttachment(value.file, value.folderId);
        if (uploadResult.error) return { error: uploadResult.error };
        attachment = uploadResult.attachment ?? null;
      }

      const noteType = value.type === "text" ? inferNoteType(value.content, Boolean(value.file), value.checklistItems) : value.type;

      const payload = {
        user_id: user.id,
        folder_id: value.folderId,
        type: noteType,
        content: value.content,
        attachment,
        reminder_title: value.reminderTitle ?? null,
        reminder_datetime: value.reminderDatetime ? new Date(value.reminderDatetime).toISOString() : null,
        reminder_priority: (value.reminderPriority ?? null) as ReminderPriority | null,
        reminder_status: noteType === "reminder" ? "pending" : null,
        checklist_items: value.checklistItems?.length ? value.checklistItems : null,
        tags: normalizeTags(value.content),
        is_pinned: false,
        is_favorite: false,
        is_archived: false,
        deleted_at: null
      };

      const { error } = await client.from("notes").insert(payload);
      if (error) return { error: error.message };
      await refreshWorkspace();
      return {};
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Could not save note." };
    }
  }

  async function updateNote(noteId: string, patch: Partial<Note>) {
    try {
      const client = ensureSupabase();
      const safePatch = {
        ...patch,
        updated_at: new Date().toISOString()
      };
      const { error } = await client.from("notes").update(safePatch).eq("id", noteId);
      if (error) return { error: error.message };
      await refreshWorkspace();
      return {};
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Could not update note." };
    }
  }

  async function deleteNote(noteId: string) {
    return updateNote(noteId, { deleted_at: new Date().toISOString() });
  }

  async function restoreNote(noteId: string) {
    return updateNote(noteId, { deleted_at: null });
  }

  function exportNotes() {
    return JSON.stringify(
      {
        profile,
        folders,
        notes,
        exported_at: new Date().toISOString()
      },
      null,
      2
    );
  }

  const value = useMemo<StudyDropContextValue>(
    () => ({
      authReady,
      loading,
      session,
      user,
      profile,
      folders,
      notes,
      searchFilters,
      setSearchFilters,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      refreshWorkspace,
      createFolder,
      renameFolder,
      deleteFolder,
      saveNote,
      updateNote,
      deleteNote,
      restoreNote,
      uploadAttachment,
      exportNotes
    }),
    [authReady, loading, session, user, profile, folders, notes, searchFilters]
  );

  return <StudyDropContext.Provider value={value}>{children}</StudyDropContext.Provider>;
}

export function useStudyDrop() {
  const context = useContext(StudyDropContext);
  if (!context) {
    throw new Error("useStudyDrop must be used within StudyDropProvider");
  }
  return context;
}
