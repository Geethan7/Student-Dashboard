"use client";

import { motion } from "framer-motion";
import { Clock3 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import type { Task } from "@/lib/types";
import { cn, daysUntil } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
}

function statusBadge(status: Task["status"]) {
  if (status === "completed") return <Badge variant="success">Completed</Badge>;
  if (status === "blocked") return <Badge variant="danger">Blocked</Badge>;
  if (status === "in-progress") return <Badge variant="warning">In progress</Badge>;
  return <Badge variant="secondary">To do</Badge>;
}

export function TaskCard({ task, onToggle }: TaskCardProps) {
  const completed = task.status === "completed";
  const days = daysUntil(task.dueDate);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      className={cn(
        "group rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700",
        completed && "bg-zinc-50/80 dark:bg-zinc-900/50"
      )}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          id={task.id}
          checked={completed}
          onCheckedChange={() => onToggle(task.id)}
          aria-label={`Mark ${task.title} as ${completed ? "incomplete" : "complete"}`}
          className="mt-0.5"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={task.id}
              className={cn(
                "cursor-pointer text-sm font-medium text-zinc-900 dark:text-zinc-50",
                completed && "text-zinc-500 line-through dark:text-zinc-400"
              )}
            >
              {task.title}
            </label>
            {statusBadge(task.status)}
          </div>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {task.description}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1">
              <Clock3 className="h-3.5 w-3.5" />
              {days < 0
                ? `${Math.abs(days)}d overdue`
                : days === 0
                  ? "Due today"
                  : `Due in ${days}d`}
            </span>
            <span>~{task.estimatedMinutes} min</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
