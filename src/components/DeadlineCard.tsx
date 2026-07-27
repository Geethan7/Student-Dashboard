"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import type { Deadline } from "@/lib/types";
import { cn, daysUntil, formatMoney, urgencyFromDeadline } from "@/lib/utils";

interface DeadlineCardProps {
  deadline: Deadline;
  expanded: boolean;
  onToggle: (id: string) => void;
  onChecklistToggle: (deadlineId: string, itemId: string) => void;
}

function urgencyBadge(dueDate: string) {
  const urgency = urgencyFromDeadline(dueDate);
  const days = daysUntil(dueDate);
  if (urgency === "overdue")
    return <Badge variant="danger">{Math.abs(days)}d overdue</Badge>;
  if (urgency === "today") return <Badge variant="danger">Due today</Badge>;
  if (urgency === "soon") return <Badge variant="warning">{days}d left</Badge>;
  return <Badge variant="secondary">{days}d left</Badge>;
}

function statusBadge(status: Deadline["status"]) {
  if (status === "blocked") return <Badge variant="danger">Blocked</Badge>;
  if (status === "submitted") return <Badge variant="success">Submitted</Badge>;
  if (status === "ready") return <Badge variant="accent">Ready</Badge>;
  return <Badge variant="warning">In progress</Badge>;
}

export function DeadlineCard({
  deadline,
  expanded,
  onToggle,
  onChecklistToggle,
}: DeadlineCardProps) {
  const urgency = urgencyFromDeadline(deadline.dueDate);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition-colors dark:border-zinc-800 dark:bg-zinc-900",
        expanded && "border-zinc-300 dark:border-zinc-700",
        urgency === "overdue" || urgency === "today"
          ? "ring-1 ring-rose-100 dark:ring-rose-950"
          : urgency === "soon"
            ? "ring-1 ring-amber-100 dark:ring-amber-950"
            : ""
      )}
    >
      <button
        type="button"
        className="flex w-full items-start justify-between gap-3 p-4 text-left hover:bg-zinc-50/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500/30 dark:hover:bg-zinc-800/40"
        onClick={() => onToggle(deadline.id)}
        aria-expanded={expanded}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              {deadline.scholarship}
            </h3>
            {statusBadge(deadline.status)}
          </div>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {deadline.organization} · {formatMoney(deadline.amount)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {urgencyBadge(deadline.dueDate)}
          <ChevronDown
            className={cn(
              "h-4 w-4 text-zinc-400 transition-transform duration-200",
              expanded && "rotate-180"
            )}
          />
        </div>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="space-y-4 border-t border-zinc-100 px-4 pb-4 pt-3 dark:border-zinc-800">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Required documents
                </p>
                <ul className="mt-2 space-y-1.5">
                  {deadline.requiredDocuments.map((doc) => (
                    <li
                      key={doc}
                      className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300"
                    >
                      <FileText className="h-3.5 w-3.5 text-zinc-400" />
                      {doc}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Notes
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {deadline.notes}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Checklist
                </p>
                <ul className="space-y-2">
                  {deadline.checklist.map((item) => (
                    <li key={item.id} className="flex items-center gap-2">
                      <Checkbox
                        id={item.id}
                        checked={item.done}
                        onCheckedChange={() =>
                          onChecklistToggle(deadline.id, item.id)
                        }
                      />
                      <label
                        htmlFor={item.id}
                        className={cn(
                          "cursor-pointer text-sm text-zinc-700 dark:text-zinc-300",
                          item.done && "text-zinc-400 line-through"
                        )}
                      >
                        {item.label}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
