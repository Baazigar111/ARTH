"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { dashboardService, projectService, taskService } from "@/services";
import { DashboardStats, Project, Task } from "@/types";
import { Icon } from "@/components/Icon";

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
          taskService.getTasks({ limit: 5 }),
        ]);
        setStats(statsData);
        setRecentProjects(projectsData.slice(0, 4));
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
        <Icon name="spinner" className="w-8 h-8 text-indigo-600 text-3xl animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl flex items-center space-x-3">
        <Icon name="alert" className="w-5 h-5 shrink-0" />
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Overview</h1>
        <p className="text-sm text-gray-500 mt-1">Summary of projects and task activity</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Projects</span>
            <Icon name="projects" className="w-5 h-5 text-indigo-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{stats?.total_projects || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Active Projects</span>
            <Icon name="clock" className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{stats?.active_projects || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Tasks</span>
            <Icon name="todo" className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{stats?.total_tasks || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Completed Tasks</span>
            <Icon name="check" className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{stats?.completed_tasks || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Pending Tasks</span>
            <Icon name="clock" className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{stats?.pending_tasks || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Your Projects</h2>
            <Link href="/projects" className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center space-x-1">
              <span>View all</span>
              <Icon name="arrow-right" className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentProjects.length === 0 ? (
            <div className="text-center py-8">
              <Icon name="projects" className="w-8 h-8 text-gray-300 mx-auto mb-2 text-2xl" />
              <p className="text-sm text-gray-500">No projects yet</p>
              <Link href="/projects" className="mt-3 inline-flex items-center space-x-1 text-xs font-medium text-indigo-600 hover:text-indigo-700">
                <Icon name="plus" className="w-3.5 h-3.5" />
                <span>Create your first project</span>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentProjects.map((p) => (
                <Link
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className="py-3 flex items-center justify-between group hover:bg-gray-50 -mx-2 px-2 rounded-lg transition-colors"
                >
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 group-hover:text-indigo-600 transition-colors">
                      {p.name}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-1">{p.description || "No description"}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-gray-400">
                      {p.tasks_count ?? 0} tasks
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Tasks</h2>
            <Link href="/tasks" className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center space-x-1">
              <span>View all</span>
              <Icon name="arrow-right" className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentTasks.length === 0 ? (
            <div className="text-center py-8">
              <Icon name="todo" className="w-8 h-8 text-gray-300 mx-auto mb-2 text-2xl" />
              <p className="text-sm text-gray-500">No tasks found</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentTasks.map((t) => (
                <Link
                  key={t.id}
                  href={`/tasks/${t.id}`}
                  className="py-3 flex items-center justify-between group hover:bg-gray-50 -mx-2 px-2 rounded-lg transition-colors"
                >
                  <div className="space-y-1">
                    <h3 className="text-sm font-medium text-gray-900 group-hover:text-indigo-600 transition-colors">
                      {t.title}
                    </h3>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        t.status === "Completed" ? "bg-emerald-50 text-emerald-700" :
                        t.status === "In Progress" ? "bg-blue-50 text-blue-700" : "bg-gray-100 text-gray-700"
                      }`}>
                        {t.status}
                      </span>
                      <span>•</span>
                      <span>{t.priority}</span>
                    </div>
                  </div>
                  {t.assignee && (
                    <span className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded">
                      {t.assignee.name}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
