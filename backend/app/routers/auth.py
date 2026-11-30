from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.auth import UserRegister, UserLogin, TokenResponse, UserResponse, ApiResponse
from app.services.auth_service import AuthService

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/register", response_model=ApiResponse[UserResponse], status_code=status.HTTP_201_CREATED)
def register(data: UserRegister, db: Session = Depends(get_db)):
    user = AuthService.register_user(db, data)
    return ApiResponse(
        success=True,
        message="User registered successfully",
        data=user
    )

@router.post("/login", response_model=ApiResponse[TokenResponse])
def login(data: UserLogin, db: Session = Depends(get_db)):
    token_data = AuthService.authenticate_user(db, data)
    return ApiResponse(
        success=True,
        message="Login successful",
        data=token_data
    )

@router.post("/logout", response_model=ApiResponse[None])
def logout(current_user: User = Depends(get_current_user)):
    return ApiResponse(
        success=True,
        message="Logged out successfully",
        data=None
    )

@router.get("/me", response_model=ApiResponse[UserResponse])
def get_me(current_user: User = Depends(get_current_user)):
    return ApiResponse(
        success=True,
        message="Current user profile retrieved successfully",
        data=UserResponse.model_validate(current_user)
    )
