"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface ProgressCardProps {
  name: string;
  percentComplete: number;
  remainingTasks: number;
  weeklyCompleted: number;
  weeklyGoal: number;
  primaryActionLabel: string;
  onPrimaryAction: () => void;
}

export function ProgressCard({
  name,
  percentComplete,
  remainingTasks,
  weeklyCompleted,
  weeklyGoal,
  primaryActionLabel,
  onPrimaryAction,
}: ProgressCardProps) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900"
      aria-labelledby="hero-greeting"
    >
      <div className="grid gap-8 lg:grid-cols-[1.4fr_0.8fr] lg:items-end">
        <div>
          <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
            Scholarship applications
          </p>
          <h1
            id="hero-greeting"
            className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50"
          >
            {greeting}, {name}
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            You&apos;re <span className="font-medium text-zinc-900 dark:text-zinc-100">{percentComplete}%</span>{" "}
            through this cycle. {remainingTasks > 0
              ? `Finish ${Math.min(2, remainingTasks)} task${Math.min(2, remainingTasks) === 1 ? "" : "s"} today to stay on track.`
              : "You cleared your open tasks — nice work."}
          </p>

          <div className="mt-6 max-w-md space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-500 dark:text-zinc-400">Cycle progress</span>
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {percentComplete}%
              </span>
            </div>
            <Progress value={percentComplete} aria-label="Cycle progress" />
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Weekly apply goal: {weeklyCompleted}/{weeklyGoal} submitted
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-950/60">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Do this next
          </p>
          <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            Clear the blocked recommendation request first — it unlocks your highest-value deadline.
          </p>
          <Button
            className="mt-4 w-full sm:w-auto"
            variant="accent"
            onClick={onPrimaryAction}
          >
            {primaryActionLabel}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.section>
  );
}
