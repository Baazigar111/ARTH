"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { taskService, projectService } from "@/services";
import { useAuth } from "@/context/AuthContext";
import { Task, ProjectMember, TaskPriority, TaskStatus } from "@/types";
import { Icon } from "@/components/Icon";
import { PriorityBadge, StatusBadge } from "@/components/Badges";

export default function TaskDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const taskId = Number(params.id);

  const [task, setTask] = useState<Task | null>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [status, setStatus] = useState<TaskStatus>("Todo");
  const [assigneeId, setAssigneeId] = useState<string>("");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [updateError, setUpdateError] = useState("");

  const loadTask = async () => {
    try {
      setLoading(true);
      setError("");
      const taskData = await taskService.getTask(taskId);
      setTask(taskData);
      setTitle(taskData.title);
      setDescription(taskData.description || "");
      setPriority(taskData.priority);
      setStatus(taskData.status);
      setAssigneeId(taskData.assignee_id ? String(taskData.assignee_id) : "");
      setDueDate(taskData.due_date ? taskData.due_date.slice(0, 10) : "");

      if (taskData.project_id) {
        const mems = await projectService.getMembers(taskData.project_id);
        setMembers(mems);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load task details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (taskId) {
      loadTask();
    }
  }, [taskId]);

  const canUpdate = user && task && (user.id === task.created_by || user.id === task.assignee_id);
  const canDelete = user && task && task.project && (user.id === task.project.owner_id && task.status === "Todo");

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdateError("");
    setSubmitting(true);

    try {
      const updated = await taskService.updateTask(taskId, {
        title,
        description,
        priority,
        status,
        assignee_id: assigneeId ? Number(assigneeId) : null,
        due_date: dueDate || null,
      });
      setTask(updated);
      setIsEditing(false);
    } catch (err: any) {
      setUpdateError(err.response?.data?.message || "Failed to update task");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this task?")) {
      return;
    }
    try {
      await taskService.deleteTask(taskId);
      router.push(`/projects/${task?.project_id}`);
    } catch (err: any) {
      alert(err.response?.data?.message || "Cannot delete task: status must be Todo and you must be project owner.");
    }
  };

  const handleQuickStatusChange = async (newStatus: TaskStatus) => {
    try {
      const updated = await taskService.updateTask(taskId, { status: newStatus });
      setTask(updated);
      setStatus(newStatus);
    } catch (err: any) {
      alert(err.response?.data?.message || "Could not update status");
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Icon name="spinner" className="w-6 h-6 text-zinc-600" />
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-md flex items-center gap-2.5 text-xs">
        <Icon name="alert" className="w-4 h-4 shrink-0" />
        <span>{error || "Task not found"}</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <Link href={`/projects/${task.project_id}`} className="hover:text-zinc-900 inline-flex items-center gap-1">
            <Icon name="arrow-left" className="w-3.5 h-3.5" />
            <span>{task.project?.name || `Project #${task.project_id}`}</span>
          </Link>
          <span>/</span>
          <span className="font-mono text-zinc-700">#{task.id}</span>
        </div>

        <div className="flex items-center gap-2">
          {canUpdate && !isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="px-3 py-1.5 border border-zinc-300 rounded-md text-xs font-medium text-zinc-700 hover:bg-zinc-50 inline-flex items-center gap-1.5 bg-white"
            >
              <Icon name="edit" className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          )}

          {canDelete && (
            <button
              onClick={handleDelete}
              className="px-3 py-1.5 border border-rose-200 text-rose-700 rounded-md text-xs font-medium hover:bg-rose-50 inline-flex items-center gap-1.5 bg-white"
            >
              <Icon name="trash" className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg border border-zinc-200 p-6">
          {updateError && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-md">
              {updateError}
            </div>
          )}

          {isEditing ? (
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-9 px-3 border border-zinc-300 rounded-md text-sm focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Description</label>
                <textarea
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-md text-sm focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TaskStatus)}
                    className="w-full h-9 px-3 border border-zinc-300 rounded-md text-sm bg-white focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                  >
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full h-9 px-3 border border-zinc-300 rounded-md text-sm bg-white focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">Assignee</label>
                  <select
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="w-full h-9 px-3 border border-zinc-300 rounded-md text-sm bg-white focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                  >
                    <option value="">Unassigned</option>
                    {members.map((m) => (
                      <option key={m.user.id} value={m.user.id}>
                        {m.user.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">Due date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full h-9 px-3 border border-zinc-300 rounded-md text-sm focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1.5 border border-zinc-300 rounded-md text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-md text-xs font-medium disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  {submitting && <Icon name="spinner" className="w-3.5 h-3.5" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-semibold text-zinc-900 tracking-tight">{task.title}</h1>
              </div>

              <div className="pt-4 border-t border-zinc-100">
                <h3 className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 mb-2">
                  Description
                </h3>
                <p className="text-sm text-zinc-700 whitespace-pre-wrap leading-relaxed">
                  {task.description || "No description provided."}
                </p>
              </div>
            </div>
          )}
        </div>

        <aside className="bg-white rounded-lg border border-zinc-200 overflow-hidden h-fit">
          <div className="px-4 py-3 border-b border-zinc-200 bg-zinc-50/60">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">Properties</h2>
          </div>

          <div className="p-4 space-y-4 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="text-zinc-500">Status</span>
              {canUpdate ? (
                <select
                  value={task.status}
                  onChange={(e) => handleQuickStatusChange(e.target.value as TaskStatus)}
                  className="h-7 px-2 border border-zinc-200 rounded bg-white font-medium text-zinc-800 focus:outline-none focus:border-zinc-900"
                >
                  <option value="Todo">Todo</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              ) : (
                <StatusBadge status={task.status} />
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-zinc-500">Priority</span>
              <PriorityBadge priority={task.priority} />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-zinc-500">Assignee</span>
              <span className="font-medium text-zinc-900">{task.assignee?.name || "Unassigned"}</span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-zinc-500">Creator</span>
              <span className="font-medium text-zinc-900">{task.creator?.name || "Unknown"}</span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-zinc-500">Due date</span>
              <span className="font-medium text-zinc-900 tabular-nums">
                {task.due_date ? new Date(task.due_date).toLocaleDateString() : "None"}
              </span>
            </div>

            <div className="pt-3 border-t border-zinc-100 space-y-1.5 text-[11px] text-zinc-400 tabular-nums">
              <div className="flex justify-between">
                <span>Created</span>
                <span>{new Date(task.created_at).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Updated</span>
                <span>{new Date(task.updated_at).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
