from typing import Optional
from fastapi import HTTPException, status

class AppException(HTTPException):
    def __init__(self, status_code: int, message: str, detail: Optional[dict] = None):
        super().__init__(status_code=status_code, detail={"message": message, "detail": detail})
        self.message = message
        self.custom_detail = detail

class BadRequestException(AppException):
    def __init__(self, message: str = "Invalid request", detail: Optional[dict] = None):
        super().__init__(status_code=status.HTTP_400_BAD_REQUEST, message=message, detail=detail)

class UnauthorizedException(AppException):
    def __init__(self, message: str = "Authentication required or invalid", detail: Optional[dict] = None):
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, message=message, detail=detail)

class ForbiddenException(AppException):
    def __init__(self, message: str = "Access denied: insufficient permissions", detail: Optional[dict] = None):
        super().__init__(status_code=status.HTTP_403_FORBIDDEN, message=message, detail=detail)

class NotFoundException(AppException):
    def __init__(self, message: str = "Resource not found", detail: Optional[dict] = None):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, message=message, detail=detail)

class ConflictException(AppException):
    def __init__(self, message: str = "Resource conflict occurred", detail: Optional[dict] = None):
        super().__init__(status_code=status.HTTP_409_CONFLICT, message=message, detail=detail)
