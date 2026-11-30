from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.task import TaskStatus, TaskPriority
from app.schemas.auth import ApiResponse
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse, PaginatedTasksResponse
from app.services.task_service import TaskService

router = APIRouter(tags=["Tasks"])

@router.post("/api/projects/{project_id}/tasks", response_model=ApiResponse[TaskResponse], status_code=status.HTTP_201_CREATED)
def create_task(project_id: int, data: TaskCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = TaskService.create_task(db, current_user, project_id, data)
    return ApiResponse(
        success=True,
        message="Task created successfully",
        data=task
    )

@router.get("/api/projects/{project_id}/tasks", response_model=ApiResponse[List[TaskResponse]])
def list_project_tasks(project_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    tasks = TaskService.list_project_tasks(db, current_user, project_id)
    return ApiResponse(
        success=True,
        message="Project tasks retrieved successfully",
        data=tasks
    )

@router.get("/api/tasks", response_model=ApiResponse[PaginatedTasksResponse])
def query_tasks(
    search: Optional[str] = Query(None),
    status: Optional[TaskStatus] = Query(None),
    priority: Optional[TaskPriority] = Query(None),
    project_id: Optional[int] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    result = TaskService.query_tasks(
        db=db,
        user=current_user,
        search=search,
        status=status,
        priority=priority,
        project_id=project_id,
        page=page,
        limit=limit
    )
    return ApiResponse(
        success=True,
        message="Tasks retrieved successfully",
        data=result
    )

@router.get("/api/tasks/{task_id}", response_model=ApiResponse[TaskResponse])
def get_task(task_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = TaskService.get_task(db, current_user, task_id)
    return ApiResponse(
        success=True,
        message="Task retrieved successfully",
        data=task
    )

@router.put("/api/tasks/{task_id}", response_model=ApiResponse[TaskResponse])
def update_task(task_id: int, data: TaskUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = TaskService.update_task(db, current_user, task_id, data)
    return ApiResponse(
        success=True,
        message="Task updated successfully",
        data=task
    )

@router.patch("/api/tasks/{task_id}", response_model=ApiResponse[TaskResponse])
def patch_task(task_id: int, data: TaskUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = TaskService.update_task(db, current_user, task_id, data)
    return ApiResponse(
        success=True,
        message="Task partially updated successfully",
        data=task
    )

@router.delete("/api/tasks/{task_id}", response_model=ApiResponse[None])
def delete_task(task_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    TaskService.delete_task(db, current_user, task_id)
    return ApiResponse(
        success=True,
        message="Task deleted successfully",
        data=None
    )
