import type { Metadata } from "next";

import "@/app/globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { StudyDropProvider } from "@/components/providers/studydrop-provider";

export const metadata: Metadata = {
  title: "StudyDrop",
  description: "A distraction-free self-chat notes app for students and focused work."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans">
        <ThemeProvider>
          <StudyDropProvider>{children}</StudyDropProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
