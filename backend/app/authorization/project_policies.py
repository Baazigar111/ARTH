from typing import Optional
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.project import Project
from app.models.project_member import ProjectMember
from app.authorization.authorization_errors import AuthorizationError

class ProjectPolicies:
    @staticmethod
    def is_project_member(db: Session, user_id: int, project_id: int) -> bool:
        membership = db.query(ProjectMember).filter(
            ProjectMember.project_id == project_id,
            ProjectMember.user_id == user_id
        ).first()
        return membership is not None

    @classmethod
    def can_view_project(cls, db: Session, user: User, project: Project) -> bool:
        if not cls.is_project_member(db, user.id, project.id):
            raise AuthorizationError(
                "Access denied: you must be a member of this project to view it",
                policy_name="project:view"
            )
        return True

    @staticmethod
    def can_update_project(db: Session, user: User, project: Project) -> bool:
        if project.owner_id != user.id:
            raise AuthorizationError(
                "Access denied: only the project owner may update project details",
                policy_name="project:update"
            )
        return True

    @staticmethod
    def can_delete_project(db: Session, user: User, project: Project) -> bool:
        if project.owner_id != user.id:
            raise AuthorizationError(
                "Access denied: only the project owner may delete the project",
                policy_name="project:delete"
            )
        return True

    @classmethod
    def can_create_task(cls, db: Session, user: User, project: Project) -> bool:
        if not cls.is_project_member(db, user.id, project.id):
            raise AuthorizationError(
                "Access denied: only project members may create tasks",
                policy_name="task:create"
            )
        return True

    @staticmethod
    def can_manage_members(db: Session, user: User, project: Project) -> bool:
        if project.owner_id != user.id:
            raise AuthorizationError(
                "Access denied: only the project owner may manage project members",
                policy_name="project:manage_members"
            )
        return True
