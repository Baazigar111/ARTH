import React from "react";
import { TaskPriority, TaskStatus } from "@/types";

export const StatusBadge: React.FC<{ status: TaskStatus }> = ({ status }) => {
  const styles: Record<TaskStatus, { dot: string; text: string; bg: string }> = {
    Todo: {
      dot: "border border-zinc-400 bg-transparent",
      text: "text-zinc-700",
      bg: "bg-zinc-100 border-zinc-200",
    },
    "In Progress": {
      dot: "bg-amber-500",
      text: "text-amber-800",
      bg: "bg-amber-50 border-amber-200/80",
    },
    Completed: {
      dot: "bg-emerald-600",
      text: "text-emerald-800",
      bg: "bg-emerald-50 border-emerald-200/80",
    },
  };

  const s = styles[status] || styles.Todo;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[11px] font-medium whitespace-nowrap ${s.bg} ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: TaskPriority }> = ({ priority }) => {
  const styles: Record<TaskPriority, { bar: string; text: string }> = {
    High: { bar: "bg-rose-500", text: "text-rose-700" },
    Medium: { bar: "bg-amber-500", text: "text-amber-700" },
    Low: { bar: "bg-zinc-400", text: "text-zinc-600" },
  };

  const s = styles[priority] || styles.Medium;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${s.text}`}>
      <span className={`w-1.5 h-3 rounded-sm ${s.bar}`} />
      {priority}
    </span>
  );
};
