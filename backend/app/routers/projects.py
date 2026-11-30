from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.auth import ApiResponse
from app.schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ProjectResponse,
    ProjectDetailResponse,
    ProjectMemberResponse,
    AddMemberRequest
)
from app.services.project_service import ProjectService

router = APIRouter(prefix="/api/projects", tags=["Projects"])

@router.post("", response_model=ApiResponse[ProjectDetailResponse], status_code=status.HTTP_201_CREATED)
def create_project(data: ProjectCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = ProjectService.create_project(db, current_user, data)
    return ApiResponse(
        success=True,
        message="Project created successfully",
        data=project
    )

@router.get("", response_model=ApiResponse[List[ProjectResponse]])
def list_projects(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    projects = ProjectService.get_user_projects(db, current_user)
    return ApiResponse(
        success=True,
        message="Projects retrieved successfully",
        data=projects
    )

@router.get("/{project_id}", response_model=ApiResponse[ProjectDetailResponse])
def get_project(project_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = ProjectService.get_project_detail(db, current_user, project_id)
    return ApiResponse(
        success=True,
        message="Project details retrieved successfully",
        data=project
    )

@router.put("/{project_id}", response_model=ApiResponse[ProjectDetailResponse])
def update_project(project_id: int, data: ProjectUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = ProjectService.update_project(db, current_user, project_id, data)
    return ApiResponse(
        success=True,
        message="Project updated successfully",
        data=project
    )

@router.delete("/{project_id}", response_model=ApiResponse[None])
def delete_project(project_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ProjectService.delete_project(db, current_user, project_id)
    return ApiResponse(
        success=True,
        message="Project deleted successfully",
        data=None
    )

@router.get("/{project_id}/members", response_model=ApiResponse[List[ProjectMemberResponse]])
def list_members(project_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    members = ProjectService.list_members(db, current_user, project_id)
    return ApiResponse(
        success=True,
        message="Members retrieved successfully",
        data=members
    )

@router.post("/{project_id}/members", response_model=ApiResponse[ProjectMemberResponse], status_code=status.HTTP_201_CREATED)
def add_member(project_id: int, data: AddMemberRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    member = ProjectService.add_member(db, current_user, project_id, data)
    return ApiResponse(
        success=True,
        message="Member added successfully",
        data=member
    )

@router.delete("/{project_id}/members/{user_id}", response_model=ApiResponse[None])
def remove_member(project_id: int, user_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ProjectService.remove_member(db, current_user, project_id, user_id)
    return ApiResponse(
        success=True,
        message="Member removed successfully",
        data=None
    )
