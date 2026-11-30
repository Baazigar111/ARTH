from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.auth import ApiResponse
from app.schemas.task import DashboardStatsResponse
from app.services.task_service import TaskService

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/stats", response_model=ApiResponse[DashboardStatsResponse])
def get_dashboard_stats(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    stats = TaskService.get_dashboard_stats(db, current_user)
    return ApiResponse(
        success=True,
        message="Dashboard statistics retrieved successfully",
        data=stats
    )
