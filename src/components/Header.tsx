"use client";

import { Moon, Sun, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  cycle: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export function Header({ cycle, darkMode, onToggleDarkMode }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/80 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              GrantPath
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{cycle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-zinc-200 px-2.5 py-1 text-xs text-zinc-600 sm:inline-flex dark:border-zinc-800 dark:text-zinc-300">
            Scholarship workflow
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            onClick={onToggleDarkMode}
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <div
            className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            aria-label="Sarah Chen"
          >
            SC
          </div>
        </div>
      </div>
    </header>
  );
}
