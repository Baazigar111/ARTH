"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { taskService, projectService } from "@/services";
import { useAuth } from "@/context/AuthContext";
import { Task, ProjectMember, TaskPriority, TaskStatus } from "@/types";
import { Icon } from "@/components/Icon";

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
    if (!confirm("Are you sure you want to delete this task?")) {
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
        <Icon name="spinner" className="w-8 h-8 text-indigo-600 text-3xl animate-spin" />
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl flex items-center space-x-3">
        <Icon name="alert" className="w-5 h-5 shrink-0" />
        <p className="text-sm">{error || "Task not found"}</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href={`/projects/${task.project_id}`}
          className="text-sm font-medium text-gray-500 hover:text-gray-900 flex items-center space-x-1"
        >
          <Icon name="arrow-left" className="w-4 h-4" />
          <span>Back to Project</span>
        </Link>

        <div className="flex items-center space-x-3">
          {canUpdate && !isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 flex items-center space-x-1.5"
            >
              <Icon name="edit" className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          )}

          {canDelete && (
            <button
              onClick={handleDelete}
              className="px-3 py-1.5 border border-red-200 text-red-600 rounded-lg text-xs font-medium hover:bg-red-50 flex items-center space-x-1.5"
            >
              <Icon name="trash" className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 space-y-6">
        {updateError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
            {updateError}
          </div>
        )}

        {isEditing ? (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="Todo">Todo</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
                <select
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center space-x-2"
              >
                {submitting && <Icon name="spinner" className="w-4 h-4 animate-spin" />}
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{task.title}</h1>
                <p className="text-xs text-gray-400 mt-1">
                  Created {new Date(task.created_at).toLocaleString()} • Updated {new Date(task.updated_at).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <select
                  value={task.status}
                  onChange={(e) => handleQuickStatusChange(e.target.value as TaskStatus)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-gray-200 bg-white"
                >
                  <option value="Todo">Todo</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                {task.description || "No description provided."}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
              <div>
                <span className="text-xs text-gray-400 block">Priority</span>
                <span className="text-sm font-semibold text-gray-900">{task.priority}</span>
              </div>

              <div>
                <span className="text-xs text-gray-400 block">Assignee</span>
                <span className="text-sm font-semibold text-gray-900">{task.assignee?.name || "Unassigned"}</span>
              </div>

              <div>
                <span className="text-xs text-gray-400 block">Creator</span>
                <span className="text-sm font-semibold text-gray-900">{task.creator?.name || "Unknown"}</span>
              </div>

              <div>
                <span className="text-xs text-gray-400 block">Due Date</span>
                <span className="text-sm font-semibold text-gray-900">
                  {task.due_date ? new Date(task.due_date).toLocaleDateString() : "None"}
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
