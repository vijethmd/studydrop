"use client";

import { Menu, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Sidebar } from "@/components/layout/sidebar";
import { useStudyDrop } from "@/components/providers/studydrop-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { APP_NAME } from "@/lib/constants";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { searchFilters, setSearchFilters } = useStudyDrop();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const isFolderPage = pathname.startsWith("/folders/");

  const pageTitle = useMemo(() => {
    if (pathname.startsWith("/dashboard")) return "Dashboard";
    if (pathname.startsWith("/search")) return "Search";
    if (pathname.startsWith("/settings")) return "Settings";
    return "Folder";
  }, [pathname]);

  return (
    <div className="min-h-screen bg-transparent">
      <div className={`mx-auto grid min-h-screen max-w-[1600px] ${sidebarCollapsed ? "lg:grid-cols-[96px_minmax(0,1fr)]" : "lg:grid-cols-[300px_minmax(0,1fr)]"} lg:h-screen`}>
        <Sidebar
          mobileOpen={mobileSidebarOpen}
          onClose={() => setMobileSidebarOpen(false)}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((current) => !current)}
        />

        <div className="flex min-h-screen flex-col lg:h-screen lg:min-h-0 lg:overflow-hidden">
          {isFolderPage ? (
            <button
              className="fixed left-4 top-4 z-40 rounded-2xl border border-border bg-card/95 p-3 text-foreground shadow-soft backdrop-blur-xl lg:hidden"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open folders"
            >
              <Menu className="h-5 w-5" />
            </button>
          ) : null}

          {isFolderPage ? null : (
            <header className="sticky top-0 z-30 border-b border-border/70 bg-background/75 backdrop-blur-xl">
              <div className="flex items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
                <button
                  className="rounded-2xl border border-border bg-card p-3 text-foreground lg:hidden"
                  onClick={() => setMobileSidebarOpen(true)}
                >
                  <Menu className="h-5 w-5" />
                </button>

                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-muted-foreground">
                    <Sparkles className="h-3.5 w-3.5" />
                    {APP_NAME}
                  </div>
                  <h1 className="truncate text-2xl font-semibold text-foreground">{pageTitle}</h1>
                </div>

                <div className="hidden w-full max-w-md items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 md:flex">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    className="border-0 bg-transparent p-0"
                    placeholder="Search notes, tags, reminders"
                    value={searchFilters.query}
                    onChange={(event) => setSearchFilters((current) => ({ ...current, query: event.target.value }))}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        router.push("/search");
                      }
                    }}
                  />
                </div>

                <Link href="/search" className="md:hidden">
                  <Button variant="secondary">Search</Button>
                </Link>
              </div>
            </header>
          )}

          <main
            className={`flex-1 px-4 py-4 sm:px-6 lg:px-8 ${
              isFolderPage ? "lg:min-h-0 lg:overflow-hidden lg:py-4" : "lg:overflow-y-auto lg:py-6"
            }`}
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
