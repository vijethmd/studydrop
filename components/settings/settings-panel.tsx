"use client";

import { Download, MoonStar, SunMedium } from "lucide-react";
import { useMemo } from "react";

import { useTheme } from "@/components/providers/theme-provider";
import { useStudyDrop } from "@/components/providers/studydrop-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Toggle } from "@/components/ui/toggle";
import { getInitials } from "@/lib/utils";

export function SettingsPanel() {
  const { theme, setTheme } = useTheme();
  const { profile, exportNotes } = useStudyDrop();

  const backupStatus = useMemo(() => "Cloud sync is handled by Supabase and updates in real time when you are online.", []);

  function handleExport() {
    const json = exportNotes();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `studydrop-export-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
      <Card className="p-6">
        <div className="mb-5 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-[24px] bg-primary/10 text-lg font-semibold text-primary">
            {getInitials(profile?.full_name)}
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Profile</p>
            <h2 className="mt-1 text-2xl font-semibold text-foreground">{profile?.full_name ?? "StudyDrop User"}</h2>
            <p className="text-sm text-muted-foreground">{profile?.email ?? "No email available"}</p>
          </div>
        </div>
        <div className="rounded-[24px] bg-accent/60 p-5 text-sm leading-7 text-muted-foreground">
          StudyDrop is intentionally minimal: one account, one focused workspace, and a fast capture flow that stays close to your self-chat habit.
        </div>
      </Card>

      <Card className="p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Appearance</p>
            <h3 className="mt-1 text-2xl font-semibold text-foreground">Theme</h3>
          </div>
          {theme === "dark" ? <MoonStar className="h-5 w-5 text-primary" /> : <SunMedium className="h-5 w-5 text-warning" />}
        </div>
        <Toggle checked={theme === "dark"} onChange={(checked) => setTheme(checked ? "dark" : "light")} label="Use dark mode" />
      </Card>

      <Card className="p-6">
        <div className="mb-5">
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Backup & Sync</p>
          <h3 className="mt-1 text-2xl font-semibold text-foreground">Cloud storage</h3>
        </div>
        <p className="text-sm leading-7 text-muted-foreground">{backupStatus}</p>
      </Card>

      <Card className="p-6">
        <div className="mb-5">
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Export</p>
          <h3 className="mt-1 text-2xl font-semibold text-foreground">Download your notes</h3>
        </div>
        <p className="mb-4 text-sm leading-7 text-muted-foreground">
          Export folders, notes, reminder metadata, favorites, and timestamps to a clean JSON file.
        </p>
        <Button className="gap-2" onClick={handleExport}>
          <Download className="h-4 w-4" />
          Export Notes
        </Button>
      </Card>
    </div>
  );
}
