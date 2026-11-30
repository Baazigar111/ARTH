from typing import Any, Optional, Dict
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.project import Project
from app.models.task import Task
from app.authorization.authorization_errors import AuthorizationError
from app.authorization.project_policies import ProjectPolicies
from app.authorization.task_policies import TaskPolicies
from app.core.exceptions import ForbiddenException, BadRequestException

def authorize(
    db: Session,
    user: User,
    action: str,
    resource: Any,
    context: Optional[Dict[str, Any]] = None
) -> bool:
    try:
        if isinstance(resource, Project):
            if action == "view":
                return ProjectPolicies.can_view_project(db, user, resource)
            elif action == "update":
                return ProjectPolicies.can_update_project(db, user, resource)
            elif action == "delete":
                return ProjectPolicies.can_delete_project(db, user, resource)
            elif action == "create_task":
                return ProjectPolicies.can_create_task(db, user, resource)
            elif action == "manage_members":
                return ProjectPolicies.can_manage_members(db, user, resource)
            else:
                raise AuthorizationError(f"Unknown action '{action}' on Project resource")

        elif isinstance(resource, Task):
            if action == "view":
                return TaskPolicies.can_view_task(db, user, resource)
            elif action == "update":
                return TaskPolicies.can_update_task(db, user, resource)
            elif action == "delete":
                return TaskPolicies.can_delete_task(db, user, resource)
            elif action == "complete":
                return TaskPolicies.can_complete_task(db, user, resource, context)
            else:
                raise AuthorizationError(f"Unknown action '{action}' on Task resource")

        else:
            raise AuthorizationError(f"Unsupported resource type '{type(resource).__name__}'")

    except AuthorizationError as e:
        if e.policy_name == "task:complete":
            raise BadRequestException(e.message)
        raise ForbiddenException(e.message)
