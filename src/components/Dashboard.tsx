"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { Header } from "@/components/Header";
import { ProgressCard } from "@/components/ProgressCard";
import { TaskCard } from "@/components/TaskCard";
import { DeadlineCard } from "@/components/DeadlineCard";
import { ActivityFeed } from "@/components/ActivityFeed";
import { InsightCard } from "@/components/InsightCard";
import { Button } from "@/components/ui/button";
import { initialDashboardData } from "@/lib/data";
import type { ActivityItem, Insight, TaskFilter } from "@/lib/types";
import { cn, daysUntil, urgencyFromDeadline } from "@/lib/utils";

function buildInsights(
  tasksCompleted: number,
  tasksTotal: number,
  soonCount: number,
  blockedCount: number
): Insight[] {
  const insights: Insight[] = [];

  if (blockedCount > 0) {
    insights.push({
      id: "i1",
      title: "One blocker is holding the most money",
      body: "Gates Scholarship is waiting on a recommendation. Clearing that unlocks a $10k deadline before the end of the week.",
      tone: "warning",
    });
  }

  if (soonCount > 0) {
    insights.push({
      id: "i2",
      title: `${soonCount} scholarship${soonCount === 1 ? "" : "s"} close this week`,
      body: "Prioritize anything due in under 5 days before starting longer essays that can wait.",
      tone: "info",
    });
  }

  insights.push({
    id: "i3",
    title:
      tasksCompleted === tasksTotal
        ? "You cleared every open task"
        : "You've finished every submitted app except ones still needing docs",
    body:
      tasksCompleted === tasksTotal
        ? "Nice momentum. Add one new scholarship or rest — either is a win."
        : `${tasksCompleted} of ${tasksTotal} tasks done. Portfolio-style extras can wait; documents and rec letters cannot.`,
    tone: tasksCompleted / tasksTotal >= 0.6 ? "success" : "info",
  });

  return insights.slice(0, 3);
}

export function Dashboard() {
  const [data, setData] = useState(initialDashboardData);
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>("d1");
  const [darkMode, setDarkMode] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const completedCount = data.tasks.filter((t) => t.status === "completed").length;
  const percentComplete = Math.round((completedCount / data.tasks.length) * 100);
  const remainingTasks = data.tasks.length - completedCount;
  const weeklyCompleted = data.deadlines.filter((d) => d.status === "submitted").length;
  const soonCount = data.deadlines.filter(
    (d) =>
      d.status !== "submitted" &&
      ["overdue", "today", "soon"].includes(urgencyFromDeadline(d.dueDate))
  ).length;
  const blockedCount = data.tasks.filter((t) => t.status === "blocked").length;

  const insights = useMemo(
    () => buildInsights(completedCount, data.tasks.length, soonCount, blockedCount),
    [blockedCount, completedCount, data.tasks.length, soonCount]
  );

  const filteredTasks = useMemo(() => {
    return data.tasks
      .filter((task) => {
        if (filter === "completed") return task.status === "completed";
        if (filter === "due-soon") {
          return (
            task.status !== "completed" &&
            daysUntil(task.dueDate) <= 5
          );
        }
        return true;
      })
      .filter((task) => {
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          task.title.toLowerCase().includes(q) ||
          task.description.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.status === "completed" && b.status !== "completed") return 1;
        if (b.status === "completed" && a.status !== "completed") return -1;
        return daysUntil(a.dueDate) - daysUntil(b.dueDate);
      });
  }, [data.tasks, filter, query]);

  const nextTask =
    data.tasks.find((t) => t.status === "blocked") ||
    data.tasks.find((t) => t.status !== "completed");

  function showToast(message: string) {
    setToast(message);
  }

  function pushActivity(item: Omit<ActivityItem, "id" | "timestamp">) {
    const stamp = new Date().toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
    setData((prev) => ({
      ...prev,
      activity: [
        {
          id: `a-${Date.now()}`,
          timestamp: stamp,
          ...item,
        },
        ...prev.activity,
      ].slice(0, 6),
    }));
  }

  function toggleTask(id: string) {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== id) return task;
        const completed = task.status !== "completed";
        return {
          ...task,
          status: completed ? "completed" : task.id === "t1" ? "blocked" : "todo",
        };
      }),
    }));

    const task = data.tasks.find((t) => t.id === id);
    if (!task) return;
    const completing = task.status !== "completed";
    showToast(completing ? `Completed: ${task.title}` : `Reopened: ${task.title}`);
    if (completing) {
      pushActivity({
        label: "Task completed",
        detail: task.title,
        type: "complete",
      });
    }
  }

  function completePrimaryAction() {
    if (!nextTask) {
      showToast("You're all caught up");
      return;
    }
    toggleTask(nextTask.id);
    if (nextTask.scholarshipId) {
      setExpandedId(nextTask.scholarshipId);
      setFilter("all");
    }
  }

  function toggleDeadline(id: string) {
    setExpandedId((current) => (current === id ? null : id));
  }

  function toggleChecklistItem(deadlineId: string, itemId: string) {
    setData((prev) => ({
      ...prev,
      deadlines: prev.deadlines.map((deadline) => {
        if (deadline.id !== deadlineId) return deadline;
        const checklist = deadline.checklist.map((item) =>
          item.id === itemId ? { ...item, done: !item.done } : item
        );
        const allDone = checklist.every((c) => c.done);
        const blockedItem = checklist.find((c) =>
          /recommendation|FAFSA|verification/i.test(c.label)
        );
        let status = deadline.status;
        if (allDone) status = "submitted";
        else if (blockedItem && !blockedItem.done) status = "blocked";
        else if (deadline.status === "submitted" && !allDone) status = "in-progress";
        else if (deadline.status === "blocked" && blockedItem?.done) status = "in-progress";

        return { ...deadline, checklist, status };
      }),
    }));
    showToast("Checklist updated");
  }

  const filters: { id: TaskFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "due-soon", label: "Due soon" },
    { id: "completed", label: "Completed" },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <Header
        cycle={data.student.cycle}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((v) => !v)}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <ProgressCard
          name={data.student.name}
          percentComplete={percentComplete}
          remainingTasks={remainingTasks}
          weeklyCompleted={Math.min(weeklyCompleted, data.weeklyGoal)}
          weeklyGoal={data.weeklyGoal}
          primaryActionLabel={
            nextTask ? `Complete: ${nextTask.title.split(" ").slice(0, 3).join(" ")}…` : "All caught up"
          }
          onPrimaryAction={completePrimaryAction}
        />

        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.85fr]">
          <section
            className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
            aria-labelledby="next-actions-heading"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="next-actions-heading"
                  className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
                >
                  Next actions
                </h2>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  The only list that should steal your attention right now.
                </p>
              </div>
              <div className="relative w-full sm:max-w-[220px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search tasks"
                  aria-label="Search tasks"
                  className="h-9 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm outline-none ring-teal-500/30 placeholder:text-zinc-400 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Filter tasks">
              {filters.map((item) => (
                <Button
                  key={item.id}
                  role="tab"
                  aria-selected={filter === item.id}
                  size="sm"
                  variant={filter === item.id ? "default" : "outline"}
                  onClick={() => setFilter(item.id)}
                  className={cn(filter === item.id && "shadow-sm")}
                >
                  {item.label}
                </Button>
              ))}
            </div>

            <div className="mt-4 space-y-3">
              <AnimatePresence mode="popLayout">
                {filteredTasks.length === 0 ? (
                  <motion.p
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="rounded-xl border border-dashed border-zinc-200 px-4 py-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400"
                  >
                    No tasks in this view. Try All or clear search.
                  </motion.p>
                ) : (
                  filteredTasks.map((task) => (
                    <TaskCard key={task.id} task={task} onToggle={toggleTask} />
                  ))
                )}
              </AnimatePresence>
            </div>
          </section>

          <div className="space-y-6">
            <section
              className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
              aria-labelledby="deadlines-heading"
            >
              <h2
                id="deadlines-heading"
                className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                Timeline / deadlines
              </h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Color-coded by urgency. Expand for docs & checklist.
              </p>
              <div className="mt-4 space-y-3">
                {data.deadlines
                  .slice()
                  .sort((a, b) => daysUntil(a.dueDate) - daysUntil(b.dueDate))
                  .map((deadline) => (
                    <DeadlineCard
                      key={deadline.id}
                      deadline={deadline}
                      expanded={expandedId === deadline.id}
                      onToggle={toggleDeadline}
                      onChecklistToggle={toggleChecklistItem}
                    />
                  ))}
              </div>
            </section>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <ActivityFeed items={data.activity} />
          <section aria-labelledby="insights-heading" className="space-y-3">
            <div>
              <h2
                id="insights-heading"
                className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                Helpful insights
              </h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Recommendations, not vanity analytics.
              </p>
            </div>
            <div className="space-y-3">
              {insights.map((insight) => (
                <InsightCard key={insight.id} insight={insight} />
              ))}
            </div>
          </section>
        </div>
      </main>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
