from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, EmailStr
from app.schemas.auth import UserResponse

class ProjectBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None

class ProjectMemberResponse(BaseModel):
    id: int
    user_id: int
    joined_at: datetime
    user: UserResponse

    class Config:
        from_attributes = True

class ProjectResponse(ProjectBase):
    id: int
    owner_id: int
    created_at: datetime
    updated_at: datetime
    owner: UserResponse
    members_count: Optional[int] = 0
    tasks_count: Optional[int] = 0

    class Config:
        from_attributes = True

class ProjectDetailResponse(ProjectResponse):
    members: List[ProjectMemberResponse] = []

class AddMemberRequest(BaseModel):
    user_id: Optional[int] = None
    email: Optional[EmailStr] = None
