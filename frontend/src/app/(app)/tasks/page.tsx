"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { taskService, projectService } from "@/services";
import { Task, Project, TaskPriority, TaskStatus } from "@/types";
import { Icon } from "@/components/Icon";
import { PriorityBadge } from "@/components/Badges";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TaskStatus | "">("");
  const [priority, setPriority] = useState<TaskPriority | "">("");
  const [projectId, setProjectId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [taskRes, projRes] = await Promise.all([
        taskService.getTasks({
          page,
          limit,
          search: search || undefined,
          status: status || undefined,
          priority: priority || undefined,
          project_id: projectId ? Number(projectId) : undefined,
        }),
        projectService.getProjects(),
      ]);

      setTasks(taskRes.items);
      setTotal(taskRes.total);
      setTotalPages(taskRes.total_pages);
      setProjects(projRes);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [page, status, priority, projectId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadData();
  };

  const handleStatusChange = async (taskId: number, newStatus: TaskStatus) => {
    try {
      await taskService.updateTask(taskId, { status: newStatus });
      await loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update task status");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 tracking-tight">Issues &amp; Tasks</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Search and filter tasks across accessible projects</p>
        </div>
      </div>

      <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
        <div className="p-3 border-b border-zinc-200 bg-zinc-50/50 space-y-3">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-2.5 text-zinc-400">
                <Icon name="search" className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by title or description..."
                className="w-full h-9 pl-9 pr-3 border border-zinc-300 rounded-md text-xs focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-3.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-md text-xs font-medium transition-colors"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 mr-1">
              <Icon name="filter" className="w-3.5 h-3.5" />
              Filters:
            </span>

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as any);
                setPage(1);
              }}
              className="h-7 px-2.5 border border-zinc-300 rounded text-xs bg-white text-zinc-700 focus:outline-none focus:border-zinc-900"
            >
              <option value="">All statuses</option>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value as any);
                setPage(1);
              }}
              className="h-7 px-2.5 border border-zinc-300 rounded text-xs bg-white text-zinc-700 focus:outline-none focus:border-zinc-900"
            >
              <option value="">All priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            <select
              value={projectId}
              onChange={(e) => {
                setProjectId(e.target.value);
                setPage(1);
              }}
              className="h-7 px-2.5 border border-zinc-300 rounded text-xs bg-white text-zinc-700 focus:outline-none focus:border-zinc-900"
            >
              <option value="">All projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            {(status || priority || projectId || search) && (
              <button
                onClick={() => {
                  setStatus("");
                  setPriority("");
                  setProjectId("");
                  setSearch("");
                  setPage(1);
                }}
                className="text-xs text-zinc-600 hover:text-zinc-900 underline ml-auto"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="m-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-md flex items-center gap-2 text-xs">
            <Icon name="alert" className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Icon name="spinner" className="w-6 h-6 text-zinc-600" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-14">
            <Icon name="todo" className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
            <h3 className="text-sm font-medium text-zinc-900">No matching tasks</h3>
            <p className="text-xs text-zinc-500 mt-1">Try adjusting your search or filter criteria.</p>
          </div>
        ) : (
          <>
            <div className="hidden md:grid md:grid-cols-12 px-4 py-2 border-b border-zinc-200 bg-zinc-50/40 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              <div className="col-span-5">Task</div>
              <div className="col-span-2">Project</div>
              <div className="col-span-1">Priority</div>
              <div className="col-span-2">Assignee</div>
              <div className="col-span-2 text-right">Status</div>
            </div>

            <div className="divide-y divide-zinc-100">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="grid grid-cols-1 md:grid-cols-12 items-center gap-2 px-4 py-3 hover:bg-zinc-50 transition-colors"
                >
                  <div className="md:col-span-5 min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-zinc-400 tabular-nums shrink-0">#{task.id}</span>
                      <Link
                        href={`/tasks/${task.id}`}
                        className="text-sm font-medium text-zinc-900 hover:underline truncate"
                      >
                        {task.title}
                      </Link>
                    </div>
                    <p className="text-xs text-zinc-500 truncate mt-0.5">
                      {task.description || "No description"}
                    </p>
                  </div>

                  <div className="md:col-span-2 text-xs text-zinc-600 truncate">
                    {task.project ? (
                      <Link href={`/projects/${task.project.id}`} className="hover:text-zinc-900 hover:underline">
                        {task.project.name}
                      </Link>
                    ) : (
                      <span className="text-zinc-400">-</span>
                    )}
                  </div>

                  <div className="md:col-span-1">
                    <PriorityBadge priority={task.priority} />
                  </div>

                  <div className="md:col-span-2 text-xs text-zinc-600 truncate">
                    {task.assignee?.name || <span className="text-zinc-400">Unassigned</span>}
                  </div>

                  <div className="md:col-span-2 flex items-center md:justify-end gap-2">
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                      className="h-7 text-xs border border-zinc-200 rounded px-2 bg-white font-medium text-zinc-700 focus:outline-none focus:border-zinc-900"
                    >
                      <option value="Todo">Todo</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-4 py-3 border-t border-zinc-200 bg-zinc-50/40 flex items-center justify-between text-xs text-zinc-500">
              <span className="tabular-nums">
                Showing {tasks.length} of {total} tasks
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="h-7 px-2 border border-zinc-300 bg-white rounded disabled:opacity-40 hover:bg-zinc-50 text-zinc-700"
                >
                  Prev
                </button>
                <span className="tabular-nums text-zinc-700">
                  {page} / {totalPages || 1}
                </span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  className="h-7 px-2 border border-zinc-300 bg-white rounded disabled:opacity-40 hover:bg-zinc-50 text-zinc-700"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
