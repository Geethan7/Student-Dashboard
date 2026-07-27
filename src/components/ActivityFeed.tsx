"use client";

import { CheckCircle2, FileUp, Send, Sparkles, ClipboardCheck } from "lucide-react";
import type { ActivityItem } from "@/lib/types";

interface ActivityFeedProps {
  items: ActivityItem[];
}

const icons = {
  upload: FileUp,
  submit: Send,
  award: Sparkles,
  request: ClipboardCheck,
  complete: CheckCircle2,
};

export function ActivityFeed({ items }: ActivityFeedProps) {
  return (
    <section
      className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      aria-labelledby="activity-heading"
    >
      <h2
        id="activity-heading"
        className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
      >
        Recent activity
      </h2>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        Proof you&apos;re moving — not just planning.
      </p>

      <ul className="mt-4 space-y-3">
        {items.map((item) => {
          const Icon = icons[item.type];
          return (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-xl border border-transparent px-1 py-1.5"
            >
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  {item.label}
                </p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{item.detail}</p>
              </div>
              <time className="shrink-0 text-xs text-zinc-400 dark:text-zinc-500">
                {item.timestamp}
              </time>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
