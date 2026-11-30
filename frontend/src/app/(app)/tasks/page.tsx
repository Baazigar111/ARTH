"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { taskService, projectService } from "@/services";
import { Task, Project, TaskPriority, TaskStatus } from "@/types";
import { Icon } from "@/components/Icon";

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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Tasks</h1>
          <p className="text-sm text-gray-500 mt-1">Search, filter and manage tasks across your projects</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-2.5 text-gray-400">
              <Icon name="search" className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks by title or description..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-gray-100">
          <div className="flex items-center space-x-2 text-xs text-gray-500 font-medium">
            <Icon name="filter" className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as any);
              setPage(1);
            }}
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">All Statuses</option>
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
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">All Priorities</option>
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
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">All Projects</option>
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
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium ml-auto"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl flex items-center space-x-3">
          <Icon name="alert" className="w-5 h-5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Icon name="spinner" className="w-8 h-8 text-indigo-600 text-3xl animate-spin" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100 shadow-sm">
          <Icon name="todo" className="w-12 h-12 text-gray-300 mx-auto mb-3 text-4xl" />
          <h3 className="text-base font-semibold text-gray-900">No tasks found</h3>
          <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search query or filters.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="divide-y divide-gray-100">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="p-4 sm:px-6 hover:bg-gray-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Link
                      href={`/tasks/${task.id}`}
                      className="text-sm font-semibold text-gray-900 hover:text-indigo-600 transition-colors"
                    >
                      {task.title}
                    </Link>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                      task.priority === "High" ? "bg-red-50 text-red-700" :
                      task.priority === "Medium" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-700"
                    }`}>
                      {task.priority}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 line-clamp-1">{task.description || "No description"}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 pt-1">
                    {task.project && (
                      <Link href={`/projects/${task.project.id}`} className="hover:text-indigo-600 font-medium">
                        Project: {task.project.name}
                      </Link>
                    )}
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Icon name="user" className="w-3 h-3" />
                      <span>{task.assignee?.name || "Unassigned"}</span>
                    </span>
                    {task.due_date && (
                      <>
                        <span>•</span>
                        <span className="flex items-center space-x-1">
                          <Icon name="calendar" className="w-3 h-3" />
                          <span>Due {new Date(task.due_date).toLocaleDateString()}</span>
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3 shrink-0">
                  <select
                    value={task.status}
                    onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                    className="text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white font-medium focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <Link
                    href={`/tasks/${task.id}`}
                    className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-xs font-medium"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>
              Showing {tasks.length} of {total} tasks
            </span>
            <div className="flex items-center space-x-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-2 py-1 border border-gray-200 rounded-lg disabled:opacity-30 hover:bg-gray-50 font-bold"
              >
                &lt;
              </button>
              <span>Page {page} of {totalPages || 1}</span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="px-2 py-1 border border-gray-200 rounded-lg disabled:opacity-30 hover:bg-gray-50 font-bold"
              >
                &gt;
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
