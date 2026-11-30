from typing import Optional, List, Tuple
import math
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, func
from app.models.task import Task, TaskStatus, TaskPriority
from app.models.project import Project
from app.models.project_member import ProjectMember
from app.models.user import User
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse, PaginatedTasksResponse, DashboardStatsResponse
from app.authorization.policy_engine import authorize
from app.authorization.project_policies import ProjectPolicies
from app.core.exceptions import NotFoundException, BadRequestException

class TaskService:
    @staticmethod
    def create_task(db: Session, user: User, project_id: int, data: TaskCreate) -> TaskResponse:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise NotFoundException(f"Project with ID {project_id} not found")

        authorize(db, user, "create_task", project)

        if data.assignee_id:
            assignee = db.query(User).filter(User.id == data.assignee_id).first()
            if not assignee:
                raise NotFoundException("Assignee user not found")
            if not ProjectPolicies.is_project_member(db, assignee.id, project.id):
                raise BadRequestException("Task assignee must be a member of the project")

        task = Task(
            project_id=project.id,
            title=data.title.strip(),
            description=data.description.strip() if data.description else None,
            created_by=user.id,
            assignee_id=data.assignee_id,
            priority=data.priority,
            status=TaskStatus.TODO,
            due_date=data.due_date
        )
        db.add(task)
        db.commit()
        db.refresh(task)
        return TaskResponse.model_validate(task)

    @staticmethod
    def get_task(db: Session, user: User, task_id: int) -> TaskResponse:
        task = db.query(Task).filter(Task.id == task_id).first()
        if not task:
            raise NotFoundException(f"Task with ID {task_id} not found")

        authorize(db, user, "view", task)
        return TaskResponse.model_validate(task)

    @staticmethod
    def update_task(db: Session, user: User, task_id: int, data: TaskUpdate) -> TaskResponse:
        task = db.query(Task).filter(Task.id == task_id).first()
        if not task:
            raise NotFoundException(f"Task with ID {task_id} not found")

        authorize(db, user, "update", task)

        if data.assignee_id is not None:
            if data.assignee_id != 0:
                assignee = db.query(User).filter(User.id == data.assignee_id).first()
                if not assignee:
                    raise NotFoundException("Assignee user not found")
                if not ProjectPolicies.is_project_member(db, assignee.id, task.project_id):
                    raise BadRequestException("Task assignee must be a member of the project")
                target_assignee_id = assignee.id
            else:
                target_assignee_id = None
        else:
            target_assignee_id = task.assignee_id

        target_status = data.status if data.status is not None else task.status
        target_title = data.title if data.title is not None else task.title
        target_description = data.description if data.description is not None else task.description

        if target_status == TaskStatus.COMPLETED:
            authorize(
                db,
                user,
                "complete",
                task,
                context={
                    "assignee_id": target_assignee_id,
                    "title": target_title,
                    "description": target_description
                }
            )

        if data.title is not None:
            task.title = data.title.strip()
        if data.description is not None:
            task.description = data.description.strip() if data.description else None
        if data.assignee_id is not None:
            task.assignee_id = target_assignee_id
        if data.priority is not None:
            task.priority = data.priority
        if data.status is not None:
            task.status = data.status
        if data.due_date is not None:
            task.due_date = data.due_date

        db.commit()
        db.refresh(task)
        return TaskResponse.model_validate(task)

    @staticmethod
    def delete_task(db: Session, user: User, task_id: int) -> None:
        task = db.query(Task).filter(Task.id == task_id).first()
        if not task:
            raise NotFoundException(f"Task with ID {task_id} not found")

        authorize(db, user, "delete", task)

        db.delete(task)
        db.commit()

    @staticmethod
    def list_project_tasks(db: Session, user: User, project_id: int) -> List[TaskResponse]:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise NotFoundException(f"Project with ID {project_id} not found")

        authorize(db, user, "view", project)

        tasks = db.query(Task).filter(Task.project_id == project_id).order_by(Task.created_at.desc()).all()
        return [TaskResponse.model_validate(t) for t in tasks]

    @staticmethod
    def query_tasks(
        db: Session,
        user: User,
        search: Optional[str] = None,
        status: Optional[TaskStatus] = None,
        priority: Optional[TaskPriority] = None,
        project_id: Optional[int] = None,
        page: int = 1,
        limit: int = 10
    ) -> PaginatedTasksResponse:
        if page < 1:
            raise BadRequestException("Page number must be positive (>= 1)")
        if limit < 1 or limit > 100:
            raise BadRequestException("Limit must be between 1 and 100")

        member_project_ids = db.query(ProjectMember.project_id).filter(ProjectMember.user_id == user.id).subquery()
        query = db.query(Task).filter(Task.project_id.in_(member_project_ids))

        if project_id:
            query = query.filter(Task.project_id == project_id)

        if status:
            query = query.filter(Task.status == status)

        if priority:
            query = query.filter(Task.priority == priority)

        if search:
            search_term = f"%{search.strip()}%"
            query = query.filter(
                or_(
                    Task.title.ilike(search_term),
                    Task.description.ilike(search_term)
                )
            )

        total_records = query.count()
        total_pages = math.ceil(total_records / limit) if total_records > 0 else 1
        offset = (page - 1) * limit

        tasks = query.order_by(Task.created_at.desc()).offset(offset).limit(limit).all()
        items = [TaskResponse.model_validate(t) for t in tasks]

        return PaginatedTasksResponse(
            items=items,
            page=page,
            limit=limit,
            total=total_records,
            total_records=total_records,
            total_pages=total_pages
        )

    @staticmethod
    def get_dashboard_stats(db: Session, user: User) -> DashboardStatsResponse:
        member_project_ids = db.query(ProjectMember.project_id).filter(ProjectMember.user_id == user.id).subquery()

        user_projects = db.query(Project).filter(Project.id.in_(member_project_ids)).all()
        total_projects = len(user_projects)

        tasks_query = db.query(Task).filter(Task.project_id.in_(member_project_ids))
        total_tasks = tasks_query.count()
        completed_tasks = tasks_query.filter(Task.status == TaskStatus.COMPLETED).count()
        pending_tasks = total_tasks - completed_tasks

        active_projects = 0
        for p in user_projects:
            has_pending = db.query(Task).filter(
                Task.project_id == p.id,
                Task.status != TaskStatus.COMPLETED
            ).first() is not None
            if has_pending:
                active_projects += 1

        return DashboardStatsResponse(
            total_projects=total_projects,
            active_projects=active_projects,
            total_tasks=total_tasks,
            completed_tasks=completed_tasks,
            pending_tasks=pending_tasks
        )
