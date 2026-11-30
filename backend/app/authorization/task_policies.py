from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.task import Task, TaskStatus
from app.models.project import Project
from app.authorization.authorization_errors import AuthorizationError

class TaskPolicies:
    @staticmethod
    def can_view_task(db: Session, user: User, task: Task) -> bool:
        project = task.project
        if not project:
            project = db.query(Project).filter(Project.id == task.project_id).first()

        from app.authorization.project_policies import ProjectPolicies
        if not ProjectPolicies.is_project_member(db, user.id, task.project_id):
            raise AuthorizationError(
                "Access denied: you must be a member of the project to view this task",
                policy_name="task:view"
            )
        return True

    @staticmethod
    def can_update_task(db: Session, user: User, task: Task) -> bool:
        is_creator = task.created_by == user.id
        is_assignee = task.assignee_id == user.id

        if not (is_creator or is_assignee):
            raise AuthorizationError(
                "Access denied: a task can only be updated by its creator or assignee",
                policy_name="task:update"
            )
        return True

    @staticmethod
    def can_delete_task(db: Session, user: User, task: Task) -> bool:
        if task.status != TaskStatus.TODO:
            raise AuthorizationError(
                f"Access denied: only tasks in Todo status can be deleted. Current status: '{task.status.value}'",
                policy_name="task:delete"
            )

        project = task.project
        if not project:
            project = db.query(Project).filter(Project.id == task.project_id).first()

        if not project or project.owner_id != user.id:
            raise AuthorizationError(
                "Access denied: only the project owner can delete tasks",
                policy_name="task:delete"
            )
        return True

    @staticmethod
    def can_complete_task(db: Session, user: User, task: Task, context: Optional[Dict[str, Any]] = None) -> bool:
        assignee_id = context.get("assignee_id") if context and "assignee_id" in context else task.assignee_id
        title = context.get("title") if context and "title" in context else task.title
        description = context.get("description") if context and "description" in context else task.description

        if not assignee_id:
            raise AuthorizationError(
                "Policy validation failed: a task cannot be marked as Completed without an assignee",
                policy_name="task:complete"
            )

        if not title or not str(title).strip():
            raise AuthorizationError(
                "Policy validation failed: title is required before completing a task",
                policy_name="task:complete"
            )

        if not description or not str(description).strip():
            raise AuthorizationError(
                "Policy validation failed: description is required before completing a task",
                policy_name="task:complete"
            )

        return True
