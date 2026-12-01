from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from app.models.task import TaskPriority, TaskStatus
from app.schemas.auth import UserResponse

class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    assignee_id: Optional[int] = None
    priority: TaskPriority = TaskPriority.MEDIUM
    due_date: Optional[datetime] = None

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    assignee_id: Optional[int] = None
    priority: Optional[TaskPriority] = None
    status: Optional[TaskStatus] = None
    due_date: Optional[datetime] = None

class TaskProjectSummary(BaseModel):
    id: int
    name: str
    owner_id: int

    class Config:
        from_attributes = True

class TaskResponse(TaskBase):
    id: int
    project_id: int
    created_by: Optional[int] = None
    status: TaskStatus
    created_at: datetime
    updated_at: datetime
    creator: Optional[UserResponse] = None
    assignee: Optional[UserResponse] = None
    project: Optional[TaskProjectSummary] = None

    class Config:
        from_attributes = True

class PaginatedTasksResponse(BaseModel):
    items: List[TaskResponse]
    page: int
    limit: int
    total: int
    total_records: int
    total_pages: int

class DashboardStatsResponse(BaseModel):
    total_projects: int
    active_projects: int
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
