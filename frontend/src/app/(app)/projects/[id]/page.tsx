"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { projectService, taskService } from "@/services";
import { useAuth } from "@/context/AuthContext";
import { Project, Task, ProjectMember, TaskPriority, TaskStatus } from "@/types";
import { Icon } from "@/components/Icon";
import { PriorityBadge } from "@/components/Badges";

export default function ProjectDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const projectId = Number(params.id);

  const [project, setProject] = useState<Project | null>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskPriority, setTaskPriority] = useState<TaskPriority>("Medium");
  const [taskAssignee, setTaskAssignee] = useState<string>("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskSubmitting, setTaskSubmitting] = useState(false);
  const [taskError, setTaskError] = useState("");

  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [memberEmail, setMemberEmail] = useState("");
  const [memberSubmitting, setMemberSubmitting] = useState(false);
  const [memberError, setMemberError] = useState("");

  const [isEditProjectOpen, setIsEditProjectOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [projectSubmitting, setProjectSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [projData, membersData, tasksData] = await Promise.all([
        projectService.getProject(projectId),
        projectService.getMembers(projectId),
        taskService.getProjectTasks(projectId),
      ]);
      setProject(projData);
      setMembers(membersData);
      setTasks(tasksData);
      setEditName(projData.name);
      setEditDesc(projData.description || "");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load project details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      loadData();
    }
  }, [projectId]);

  const isOwner = user && project && user.id === project.owner_id;

  const handleDeleteProject = async () => {
    if (!confirm("Delete this project? All associated tasks and memberships will be removed.")) {
      return;
    }
    try {
      await projectService.deleteProject(projectId);
      router.push("/projects");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete project");
    }
  };

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setProjectSubmitting(true);
    try {
      const updated = await projectService.updateProject(projectId, {
        name: editName,
        description: editDesc,
      });
      setProject(updated);
      setIsEditProjectOpen(false);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update project");
    } finally {
      setProjectSubmitting(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setMemberError("");
    setMemberSubmitting(true);
    try {
      await projectService.addMember(projectId, memberEmail);
      setMemberEmail("");
      setIsMemberModalOpen(false);
      const updatedMembers = await projectService.getMembers(projectId);
      setMembers(updatedMembers);
    } catch (err: any) {
      setMemberError(err.response?.data?.message || "Failed to add member");
    } finally {
      setMemberSubmitting(false);
    }
  };

  const handleRemoveMember = async (memberUserId: number) => {
    if (!confirm("Remove this member from the project? Their assigned tasks will become unassigned.")) {
      return;
    }
    try {
      await projectService.removeMember(projectId, memberUserId);
      const [updatedMembers, updatedTasks] = await Promise.all([
        projectService.getMembers(projectId),
        taskService.getProjectTasks(projectId),
      ]);
      setMembers(updatedMembers);
      setTasks(updatedTasks);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to remove member");
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setTaskError("");
    setTaskSubmitting(true);
    try {
      await taskService.createTask(projectId, {
        title: taskTitle,
        description: taskDesc,
        priority: taskPriority,
        assignee_id: taskAssignee ? Number(taskAssignee) : null,
        due_date: taskDueDate || null,
      });
      setTaskTitle("");
      setTaskDesc("");
      setTaskAssignee("");
      setTaskDueDate("");
      setIsTaskModalOpen(false);
      const updatedTasks = await taskService.getProjectTasks(projectId);
      setTasks(updatedTasks);
    } catch (err: any) {
      setTaskError(err.response?.data?.message || "Failed to create task");
    } finally {
      setTaskSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId: number, newStatus: TaskStatus) => {
    try {
      await taskService.updateTask(taskId, { status: newStatus });
      const updatedTasks = await taskService.getProjectTasks(projectId);
      setTasks(updatedTasks);
    } catch (err: any) {
      alert(err.response?.data?.message || "Could not update task status");
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Icon name="spinner" className="w-6 h-6 text-zinc-600" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-md flex items-center gap-2.5 text-xs">
        <Icon name="alert" className="w-4 h-4 shrink-0" />
        <span>{error || "Project not found or access denied"}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-zinc-500">
        <Link href="/projects" className="hover:text-zinc-900">Projects</Link>
        <span>/</span>
        <span className="font-mono text-zinc-400">PRJ-{project.id}</span>
        <span>/</span>
        <span className="text-zinc-900 font-medium truncate">{project.name}</span>
      </div>

      <div className="bg-white rounded-lg border border-zinc-200 p-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-semibold text-zinc-900 tracking-tight">{project.name}</h1>
              {isOwner && (
                <span className="px-2 py-0.5 bg-zinc-100 border border-zinc-200 text-zinc-700 text-[11px] font-medium rounded">
                  Owner
                </span>
              )}
            </div>
            <p className="text-sm text-zinc-600 mt-1.5 max-w-2xl">
              {project.description || "No description provided."}
            </p>
            <div className="flex items-center gap-3 mt-3 text-xs text-zinc-500">
              <span>Owner: <strong className="font-medium text-zinc-700">{project.owner?.name}</strong></span>
              <span className="text-zinc-300">•</span>
              <span>Created {new Date(project.created_at).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isOwner && (
              <>
                <button
                  onClick={() => setIsEditProjectOpen(true)}
                  className="px-3 py-1.5 border border-zinc-300 rounded-md text-xs font-medium text-zinc-700 hover:bg-zinc-50 inline-flex items-center gap-1.5"
                >
                  <Icon name="edit" className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={handleDeleteProject}
                  className="px-3 py-1.5 border border-rose-200 text-rose-700 rounded-md text-xs font-medium hover:bg-rose-50 inline-flex items-center gap-1.5"
                >
                  <Icon name="trash" className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </>
            )}
            <button
              onClick={() => setIsTaskModalOpen(true)}
              className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-md text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Icon name="plus" className="w-3.5 h-3.5" />
              <span>New Task</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-zinc-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200 bg-zinc-50/60 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
              Tasks ({tasks.length})
            </h2>
          </div>

          {tasks.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-xs text-zinc-500">No tasks created in this project yet.</p>
              <button
                onClick={() => setIsTaskModalOpen(true)}
                className="mt-3 text-xs font-medium text-zinc-900 hover:underline"
              >
                + Add the first task
              </button>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50 transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-zinc-400 tabular-nums">#{task.id}</span>
                      <Link
                        href={`/tasks/${task.id}`}
                        className="text-sm font-medium text-zinc-900 hover:underline truncate"
                      >
                        {task.title}
                      </Link>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-500">
                      <PriorityBadge priority={task.priority} />
                      <span className="text-zinc-300">•</span>
                      <span>{task.assignee?.name || "Unassigned"}</span>
                      {task.due_date && (
                        <>
                          <span className="text-zinc-300">•</span>
                          <span className="tabular-nums">Due {new Date(task.due_date).toLocaleDateString()}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                      className="h-7 text-xs border border-zinc-200 rounded px-2 bg-white font-medium text-zinc-700 focus:outline-none focus:border-zinc-900"
                    >
                      <option value="Todo">Todo</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>

                    <Link
                      href={`/tasks/${task.id}`}
                      className="p-1.5 text-zinc-400 hover:text-zinc-800 rounded hover:bg-zinc-100"
                      title="View details"
                    >
                      <Icon name="arrow-right" className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden h-fit">
          <div className="px-4 py-3 border-b border-zinc-200 bg-zinc-50/60 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
              Members ({members.length})
            </h2>
            {isOwner && (
              <button
                onClick={() => setIsMemberModalOpen(true)}
                className="text-xs font-medium text-zinc-900 hover:underline inline-flex items-center gap-1"
              >
                <Icon name="user-plus" className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            )}
          </div>

          <div className="divide-y divide-zinc-100 px-4">
            {members.map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-xs font-medium text-zinc-700 shrink-0">
                    {m.user.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-medium text-zinc-900 truncate">{m.user.name}</p>
                      {m.user.id === project.owner_id && (
                        <span className="text-[10px] px-1.5 py-0.5 bg-zinc-100 border border-zinc-200 text-zinc-600 rounded">
                          Owner
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-500 truncate">{m.user.email}</p>
                  </div>
                </div>
                {isOwner && m.user.id !== project.owner_id && (
                  <button
                    onClick={() => handleRemoveMember(m.user.id)}
                    className="p-1 text-zinc-400 hover:text-rose-600 rounded"
                    title="Remove member"
                  >
                    <Icon name="user-minus" className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {isTaskModalOpen && (
        <div className="fixed inset-0 bg-zinc-950/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-zinc-200 max-w-md w-full p-5 shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h2 className="text-sm font-semibold text-zinc-900">New Task</h2>
              <button onClick={() => setIsTaskModalOpen(false)} className="text-zinc-400 hover:text-zinc-700">
                <Icon name="close" className="w-4 h-4" />
              </button>
            </div>

            {taskError && (
              <div className="mt-3 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-md">
                {taskError}
              </div>
            )}

            <form onSubmit={handleCreateTask} className="space-y-3.5 mt-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Title</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full h-9 px-3 border border-zinc-300 rounded-md text-sm focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                  placeholder="Task summary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Description</label>
                <textarea
                  rows={3}
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-md text-sm focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                  placeholder="Acceptance criteria or notes..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                    className="w-full h-9 px-3 border border-zinc-300 rounded-md text-sm bg-white focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">Assignee</label>
                  <select
                    value={taskAssignee}
                    onChange={(e) => setTaskAssignee(e.target.value)}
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
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Due date</label>
                <input
                  type="date"
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                  className="w-full h-9 px-3 border border-zinc-300 rounded-md text-sm focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-3 py-1.5 border border-zinc-300 rounded-md text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={taskSubmitting}
                  className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-md text-xs font-medium disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  {taskSubmitting && <Icon name="spinner" className="w-3.5 h-3.5" />}
                  <span>Create Task</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isMemberModalOpen && (
        <div className="fixed inset-0 bg-zinc-950/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-zinc-200 max-w-md w-full p-5 shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h2 className="text-sm font-semibold text-zinc-900">Add Project Member</h2>
              <button onClick={() => setIsMemberModalOpen(false)} className="text-zinc-400 hover:text-zinc-700">
                <Icon name="close" className="w-4 h-4" />
              </button>
            </div>

            {memberError && (
              <div className="mt-3 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-md">
                {memberError}
              </div>
            )}

            <form onSubmit={handleAddMember} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Registered user email</label>
                <input
                  type="email"
                  required
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  className="w-full h-9 px-3 border border-zinc-300 rounded-md text-sm focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                  placeholder="teammate@company.com"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsMemberModalOpen(false)}
                  className="px-3 py-1.5 border border-zinc-300 rounded-md text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={memberSubmitting}
                  className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-md text-xs font-medium disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  {memberSubmitting && <Icon name="spinner" className="w-3.5 h-3.5" />}
                  <span>Add Member</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isEditProjectOpen && (
        <div className="fixed inset-0 bg-zinc-950/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-zinc-200 max-w-md w-full p-5 shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h2 className="text-sm font-semibold text-zinc-900">Edit Project</h2>
              <button onClick={() => setIsEditProjectOpen(false)} className="text-zinc-400 hover:text-zinc-700">
                <Icon name="close" className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateProject} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Project name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-9 px-3 border border-zinc-300 rounded-md text-sm focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Description</label>
                <textarea
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-md text-sm focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsEditProjectOpen(false)}
                  className="px-3 py-1.5 border border-zinc-300 rounded-md text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={projectSubmitting}
                  className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-md text-xs font-medium disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  {projectSubmitting && <Icon name="spinner" className="w-3.5 h-3.5" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
