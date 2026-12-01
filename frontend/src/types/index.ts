export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface ProjectMember {
  id: number;
  user_id: number;
  joined_at: string;
  user: User;
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  owner_id: number;
  created_at: string;
  updated_at: string;
  owner?: User;
  members?: ProjectMember[];
  members_count?: number;
  tasks_count?: number;
}

export type TaskStatus = "Todo" | "In Progress" | "Completed";
export type TaskPriority = "Low" | "Medium" | "High";

export interface Task {
  id: number;
  project_id: number;
  title: string;
  description: string | null;
  created_by: number;
  assignee_id: number | null;
  priority: TaskPriority;
  status: TaskStatus;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  creator?: User;
  assignee?: User | null;
  project?: Project;
}

export interface DashboardStats {
  total_projects: number;
  active_projects: number;
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
