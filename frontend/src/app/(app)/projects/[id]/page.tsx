"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { projectService, taskService } from "@/services";
import { useAuth } from "@/context/AuthContext";
import { Project, Task, ProjectMember, TaskPriority, TaskStatus } from "@/types";
import { Icon } from "@/components/Icon";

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
    if (!confirm("Are you sure you want to delete this project? This will permanently delete all associated tasks and members.")) {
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
        <Icon name="spinner" className="w-8 h-8 text-indigo-600 text-3xl animate-spin" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl flex items-center space-x-3">
        <Icon name="alert" className="w-5 h-5 shrink-0" />
        <p className="text-sm">{error || "Project not found or access denied"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
              {isOwner && (
                <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full">
                  Owner
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-2 max-w-2xl">{project.description || "No description provided."}</p>
          </div>

          <div className="flex items-center space-x-3">
            {isOwner && (
              <>
                <button
                  onClick={() => setIsEditProjectOpen(true)}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 flex items-center space-x-1.5"
                >
                  <Icon name="edit" className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={handleDeleteProject}
                  className="px-3 py-1.5 border border-red-200 text-red-600 rounded-lg text-xs font-medium hover:bg-red-50 flex items-center space-x-1.5"
                >
                  <Icon name="trash" className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </>
            )}
            <button
              onClick={() => setIsTaskModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow-sm flex items-center space-x-2"
            >
              <Icon name="plus" className="w-4 h-4 font-bold" />
              <span>New Task</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
              <Icon name="todo" className="w-5 h-5 text-gray-400" />
              <span>Project Tasks ({tasks.length})</span>
            </h2>
          </div>

          {tasks.length === 0 ? (
            <div className="p-8 bg-white rounded-xl border border-gray-100 text-center">
              <Icon name="todo" className="w-10 h-10 text-gray-300 mx-auto mb-2 text-3xl" />
              <p className="text-sm text-gray-500">No tasks created yet</p>
              <button
                onClick={() => setIsTaskModalOpen(true)}
                className="mt-3 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                + Add the first task
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-gray-200 transition-colors"
                >
                  <div className="space-y-1">
                    <Link
                      href={`/tasks/${task.id}`}
                      className="text-sm font-semibold text-gray-900 hover:text-indigo-600 transition-colors"
                    >
                      {task.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                      <span className={`px-2 py-0.5 rounded font-medium ${
                        task.priority === "High" ? "bg-red-50 text-red-700" :
                        task.priority === "Medium" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-700"
                      }`}>
                        {task.priority}
                      </span>
                      <span>•</span>
                      <span>Assignee: {task.assignee?.name || "Unassigned"}</span>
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
                      className="p-1 text-gray-400 hover:text-gray-600"
                    >
                      <Icon name="edit" className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
              <Icon name="users" className="w-5 h-5 text-gray-400" />
              <span>Members ({members.length})</span>
            </h2>
            {isOwner && (
              <button
                onClick={() => setIsMemberModalOpen(true)}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center space-x-1"
              >
                <Icon name="user-plus" className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            )}
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 divide-y divide-gray-100">
            {members.map((m) => (
              <div key={m.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {m.user.name} {m.user.id === project.owner_id && "(Owner)"}
                  </p>
                  <p className="text-xs text-gray-400">{m.user.email}</p>
                </div>
                {isOwner && m.user.id !== project.owner_id && (
                  <button
                    onClick={() => handleRemoveMember(m.user.id)}
                    className="p-1 text-gray-400 hover:text-red-600"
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
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Add Task</h2>
              <button onClick={() => setIsTaskModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <Icon name="close" className="w-5 h-5" />
              </button>
            </div>

            {taskError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
                {taskError}
              </div>
            )}

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Task title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Task details..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
                  <select
                    value={taskAssignee}
                    onChange={(e) => setTaskAssignee(e.target.value)}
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
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input
                  type="date"
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={taskSubmitting}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center space-x-2"
                >
                  {taskSubmitting && <Icon name="spinner" className="w-4 h-4 animate-spin" />}
                  <span>Create Task</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isMemberModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Add Team Member</h2>
              <button onClick={() => setIsMemberModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <Icon name="close" className="w-5 h-5" />
              </button>
            </div>

            {memberError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
                {memberError}
              </div>
            )}

            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Registered User Email</label>
                <input
                  type="email"
                  required
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="colleague@company.com"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsMemberModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={memberSubmitting}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center space-x-2"
                >
                  {memberSubmitting && <Icon name="spinner" className="w-4 h-4 animate-spin" />}
                  <span>Add Member</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isEditProjectOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Edit Project</h2>
              <button onClick={() => setIsEditProjectOpen(false)} className="text-gray-400 hover:text-gray-600">
                <Icon name="close" className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProject} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditProjectOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={projectSubmitting}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center space-x-2"
                >
                  {projectSubmitting && <Icon name="spinner" className="w-4 h-4 animate-spin" />}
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
