"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { projectService } from "@/services";
import { Project } from "@/types";
import { Icon } from "@/components/Icon";

export default function ProjectsPage() {
  const searchParams = useSearchParams();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(searchParams.get("new") === "true");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await projectService.getProjects();
      setProjects(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setCreating(true);

    try {
      await projectService.createProject({ name, description });
      setName("");
      setDescription("");
      setIsModalOpen(false);
      await loadProjects();
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Failed to create project");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 tracking-tight">Projects</h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            {projects.length} accessible {projects.length === 1 ? "project" : "projects"}
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-md text-xs font-medium transition-colors"
        >
          <Icon name="plus" className="w-3.5 h-3.5" />
          <span>New Project</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-md flex items-center gap-2.5 text-xs">
          <Icon name="alert" className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Icon name="spinner" className="w-6 h-6 text-zinc-600" />
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-lg border border-zinc-200">
          <Icon name="projects" className="w-8 h-8 text-zinc-300 mx-auto mb-2.5" />
          <h3 className="text-sm font-medium text-zinc-900">No projects found</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
            Create a project to organize tasks and collaborate with team members.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-md text-xs font-medium transition-colors"
          >
            <Icon name="plus" className="w-3.5 h-3.5" />
            <span>Create Project</span>
          </button>
        </div>
      ) : (
        <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
          <div className="hidden sm:grid sm:grid-cols-12 px-4 py-2.5 border-b border-zinc-200 bg-zinc-50/60 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            <div className="col-span-5">Project</div>
            <div className="col-span-3">Owner</div>
            <div className="col-span-2 text-right">Members</div>
            <div className="col-span-2 text-right">Tasks</div>
          </div>

          <div className="divide-y divide-zinc-100">
            {projects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 px-4 py-3.5 hover:bg-zinc-50 transition-colors"
              >
                <div className="sm:col-span-5 min-w-0 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-zinc-400 tabular-nums">PRJ-{project.id}</span>
                    <span className="text-sm font-medium text-zinc-900 truncate">{project.name}</span>
                  </div>
                  <p className="text-xs text-zinc-500 truncate mt-0.5">
                    {project.description || "No description"}
                  </p>
                </div>

                <div className="sm:col-span-3 flex items-center gap-2 text-xs text-zinc-600">
                  <span className="w-5 h-5 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-[10px] font-medium text-zinc-700">
                    {(project.owner?.name || "U").charAt(0).toUpperCase()}
                  </span>
                  <span className="truncate">{project.owner?.name || "Owner"}</span>
                </div>

                <div className="sm:col-span-2 sm:text-right text-xs text-zinc-600 tabular-nums flex sm:block items-center gap-1">
                  <span className="sm:hidden text-zinc-400">Members:</span>
                  <span>{project.members_count ?? 1}</span>
                </div>

                <div className="sm:col-span-2 sm:text-right text-xs text-zinc-600 tabular-nums flex sm:block items-center gap-1">
                  <span className="sm:hidden text-zinc-400">Tasks:</span>
                  <span>{project.tasks_count ?? 0}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-zinc-950/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-zinc-200 max-w-md w-full p-5 shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h2 className="text-sm font-semibold text-zinc-900">New Project</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700 p-1 rounded"
              >
                <Icon name="close" className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mt-3 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-md">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Project name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-9 px-3 border border-zinc-300 rounded-md text-sm focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                  placeholder="e.g. Core API v2"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-md text-sm focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                  placeholder="Optional scope and notes..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 border border-zinc-300 rounded-md text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-md text-xs font-medium disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  {creating && <Icon name="spinner" className="w-3.5 h-3.5" />}
                  <span>Create Project</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
