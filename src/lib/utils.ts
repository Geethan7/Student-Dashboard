import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function daysUntil(dateStr: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function urgencyFromDeadline(dateStr: string): "overdue" | "today" | "soon" | "upcoming" {
  const days = daysUntil(dateStr);
  if (days < 0) return "overdue";
  if (days === 0) return "today";
  if (days <= 5) return "soon";
  return "upcoming";
}
