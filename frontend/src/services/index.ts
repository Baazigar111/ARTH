import { apiClient } from "./api";
import { User, Project, ProjectMember, Task, DashboardStats, PaginatedResponse, TaskStatus, TaskPriority } from "@/types";

export const authService = {
  async register(data: { name: string; email: string; password: string }) {
    const res = await apiClient.post<{ success: boolean; data: User }>("/api/auth/register", data);
    return res.data;
  },

  async login(data: { email: string; password: string }) {
    const res = await apiClient.post<{ success: boolean; data: { access_token: string; token_type: string; user: User } }>("/api/auth/login", data);
    return res.data;
  },

  async logout() {
    const res = await apiClient.post<{ success: boolean; message: string }>("/api/auth/logout");
    return res.data;
  },

  async getCurrentUser() {
    const res = await apiClient.get<{ success: boolean; data: User }>("/api/auth/me");
    return res.data.data;
  },
};

export const projectService = {
  async getProjects() {
    const res = await apiClient.get<{ success: boolean; data: Project[] }>("/api/projects");
    return res.data.data;
  },

  async getProject(id: number) {
    const res = await apiClient.get<{ success: boolean; data: Project }>("/api/projects/" + id);
    return res.data.data;
  },

  async createProject(data: { name: string; description?: string }) {
    const res = await apiClient.post<{ success: boolean; data: Project }>("/api/projects", data);
    return res.data.data;
  },

  async updateProject(id: number, data: { name: string; description?: string }) {
    const res = await apiClient.put<{ success: boolean; data: Project }>("/api/projects/" + id, data);
    return res.data.data;
  },

  async deleteProject(id: number) {
    const res = await apiClient.delete<{ success: boolean; message: string }>("/api/projects/" + id);
    return res.data;
  },

  async getMembers(projectId: number) {
    const res = await apiClient.get<{ success: boolean; data: ProjectMember[] }>("/api/projects/" + projectId + "/members");
    return res.data.data;
  },

  async addMember(projectId: number, email: string) {
    const res = await apiClient.post<{ success: boolean; data: ProjectMember }>("/api/projects/" + projectId + "/members", { email });
    return res.data.data;
  },

  async removeMember(projectId: number, userId: number) {
    const res = await apiClient.delete<{ success: boolean; message: string }>("/api/projects/" + projectId + "/members/" + userId);
    return res.data;
  },
};

export const taskService = {
  async getTasks(params?: {
    search?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    project_id?: number;
    page?: number;
    limit?: number;
  }) {
    const res = await apiClient.get<{ success: boolean; data: PaginatedResponse<Task> }>("/api/tasks", { params });
    return res.data.data;
  },

  async getProjectTasks(projectId: number) {
    const res = await apiClient.get<{ success: boolean; data: Task[] }>("/api/projects/" + projectId + "/tasks");
    return res.data.data;
  },

  async getTask(id: number) {
    const res = await apiClient.get<{ success: boolean; data: Task }>("/api/tasks/" + id);
    return res.data.data;
  },

  async createTask(projectId: number, data: {
    title: string;
    description?: string;
    priority?: TaskPriority;
    assignee_id?: number | null;
    due_date?: string | null;
  }) {
    const res = await apiClient.post<{ success: boolean; data: Task }>("/api/projects/" + projectId + "/tasks", data);
    return res.data.data;
  },

  async updateTask(id: number, data: Partial<{
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    assignee_id: number | null;
    due_date: string | null;
  }>) {
    const res = await apiClient.put<{ success: boolean; data: Task }>("/api/tasks/" + id, data);
    return res.data.data;
  },

  async deleteTask(id: number) {
    const res = await apiClient.delete<{ success: boolean; message: string }>("/api/tasks/" + id);
    return res.data;
  },
};

export const dashboardService = {
  async getStats() {
    const res = await apiClient.get<{ success: boolean; data: DashboardStats }>("/api/dashboard/stats");
    return res.data.data;
  },
};
