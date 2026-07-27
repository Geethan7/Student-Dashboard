"use client";

import { Lightbulb, AlertTriangle, PartyPopper } from "lucide-react";
import type { Insight } from "@/lib/types";
import { cn } from "@/lib/utils";

interface InsightCardProps {
  insight: Insight;
}

const styles = {
  info: {
    icon: Lightbulb,
    wrap: "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900",
    iconWrap: "bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
  },
  warning: {
    icon: AlertTriangle,
    wrap: "border-amber-200/70 bg-amber-50/50 dark:border-amber-900/50 dark:bg-amber-950/20",
    iconWrap: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  },
  success: {
    icon: PartyPopper,
    wrap: "border-emerald-200/70 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20",
    iconWrap: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
};

export function InsightCard({ insight }: InsightCardProps) {
  const style = styles[insight.tone];
  const Icon = style.icon;

  return (
    <article
      className={cn(
        "rounded-2xl border p-5 shadow-sm",
        style.wrap
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
            style.iconWrap
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            {insight.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {insight.body}
          </p>
        </div>
      </div>
    </article>
  );
}
