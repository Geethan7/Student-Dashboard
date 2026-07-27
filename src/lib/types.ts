export type TaskStatus = "todo" | "in-progress" | "blocked" | "completed";
export type TaskFilter = "all" | "due-soon" | "completed";

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate: string;
  scholarshipId?: string;
  estimatedMinutes: number;
}

export interface Deadline {
  id: string;
  scholarship: string;
  organization: string;
  amount: number;
  dueDate: string;
  status: "in-progress" | "blocked" | "ready" | "submitted";
  requiredDocuments: string[];
  notes: string;
  checklist: { id: string; label: string; done: boolean }[];
}

export interface ActivityItem {
  id: string;
  label: string;
  detail: string;
  timestamp: string;
  type: "upload" | "submit" | "award" | "request" | "complete";
}

export interface Insight {
  id: string;
  title: string;
  body: string;
  tone: "info" | "warning" | "success";
}

export interface DashboardData {
  student: {
    name: string;
    cycle: string;
  };
  weeklyGoal: number;
  tasks: Task[];
  deadlines: Deadline[];
  activity: ActivityItem[];
}
