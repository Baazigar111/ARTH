"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { dashboardService, projectService, taskService } from "@/services";
import { DashboardStats, Project, Task } from "@/types";
import { Icon } from "@/components/Icon";
import { PriorityBadge, StatusBadge } from "@/components/Badges";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentProjects, setRecentProjects] = useState<Project[]>([]);
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, projectsData, tasksData] = await Promise.all([
          dashboardService.getStats(),
          projectService.getProjects(),
          taskService.getTasks({ limit: 6 }),
        ]);
        setStats(statsData);
        setRecentProjects(projectsData.slice(0, 5));
        setRecentTasks(tasksData.items);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Icon name="spinner" className="w-6 h-6 text-zinc-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-md flex items-center gap-2.5 text-xs">
        <Icon name="alert" className="w-4 h-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  const metrics = [
    { label: "Total Projects", value: stats?.total_projects ?? 0 },
    { label: "Active Projects", value: stats?.active_projects ?? 0 },
    { label: "Total Tasks", value: stats?.total_tasks ?? 0 },
    { label: "Completed Tasks", value: stats?.completed_tasks ?? 0, accent: "text-emerald-700" },
    { label: "Pending Tasks", value: stats?.pending_tasks ?? 0, accent: "text-amber-700" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 tracking-tight">Overview</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Summary across projects you are a member of</p>
        </div>
        <Link
          href="/projects?new=true"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-md text-xs font-medium transition-colors"
        >
          <Icon name="plus" className="w-3.5 h-3.5" />
          <span>New Project</span>
        </Link>
      </div>

      <div className="bg-white border border-zinc-200 rounded-lg grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200">
        {metrics.map((m) => (
          <div key={m.label} className="px-4 py-3.5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">{m.label}</p>
            <p className={`text-2xl font-semibold tabular-nums mt-1 ${m.accent || "text-zinc-900"}`}>
              {m.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between bg-zinc-50/60">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">Projects</h2>
            <Link href="/projects" className="text-xs font-medium text-zinc-600 hover:text-zinc-900 inline-flex items-center gap-1">
              <span>All projects</span>
              <Icon name="arrow-right" className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentProjects.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-xs text-zinc-500">You don&apos;t belong to any projects yet.</p>
              <Link
                href="/projects?new=true"
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-zinc-900 hover:underline"
              >
                <Icon name="plus" className="w-3.5 h-3.5" />
                <span>Create project</span>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100">
              {recentProjects.map((p) => (
                <Link
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className="px-4 py-3 flex items-center justify-between hover:bg-zinc-50 transition-colors"
                >
                  <div className="min-w-0 pr-4">
                    <p className="text-sm font-medium text-zinc-900 truncate">{p.name}</p>
                    <p className="text-xs text-zinc-500 truncate mt-0.5">{p.description || "No description"}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 text-xs text-zinc-500 tabular-nums">
                    <span>{p.members_count ?? 1} members</span>
                    <span className="text-zinc-300">•</span>
                    <span>{p.tasks_count ?? 0} tasks</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between bg-zinc-50/60">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">Recent Tasks</h2>
            <Link href="/tasks" className="text-xs font-medium text-zinc-600 hover:text-zinc-900 inline-flex items-center gap-1">
              <span>All tasks</span>
              <Icon name="arrow-right" className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentTasks.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-xs text-zinc-500">No tasks recorded yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100">
              {recentTasks.map((t) => (
                <Link
                  key={t.id}
                  href={`/tasks/${t.id}`}
                  className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-zinc-50 transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-zinc-400 tabular-nums">#{t.id}</span>
                      <p className="text-sm font-medium text-zinc-900 truncate">{t.title}</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <StatusBadge status={t.status} />
                      <PriorityBadge priority={t.priority} />
                    </div>
                  </div>
                  <span className="text-xs text-zinc-500 shrink-0">
                    {t.assignee?.name || "Unassigned"}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
