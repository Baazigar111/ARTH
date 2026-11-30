from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.project import Project
from app.models.project_member import ProjectMember
from app.models.user import User
from app.models.task import Task
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse, ProjectDetailResponse, AddMemberRequest, ProjectMemberResponse
from app.authorization.policy_engine import authorize
from app.core.exceptions import NotFoundException, BadRequestException, ConflictException

class ProjectService:
    @staticmethod
    def create_project(db: Session, user: User, data: ProjectCreate) -> ProjectDetailResponse:
        project = Project(
            name=data.name.strip(),
            description=data.description.strip() if data.description else None,
            owner_id=user.id
        )
        db.add(project)
        db.flush()

        owner_membership = ProjectMember(
            project_id=project.id,
            user_id=user.id
        )
        db.add(owner_membership)
        db.commit()
        db.refresh(project)

        return ProjectService.get_project_detail(db, user, project.id)

    @staticmethod
    def get_user_projects(db: Session, user: User) -> List[ProjectResponse]:
        member_project_ids = db.query(ProjectMember.project_id).filter(ProjectMember.user_id == user.id).subquery()
        projects = db.query(Project).filter(Project.id.in_(member_project_ids)).order_by(Project.created_at.desc()).all()

        results = []
        for p in projects:
            m_count = db.query(func.count(ProjectMember.id)).filter(ProjectMember.project_id == p.id).scalar() or 0
            t_count = db.query(func.count(Task.id)).filter(Task.project_id == p.id).scalar() or 0
            resp = ProjectResponse.model_validate(p)
            resp.members_count = m_count
            resp.tasks_count = t_count
            results.append(resp)
        return results

    @staticmethod
    def get_project_detail(db: Session, user: User, project_id: int) -> ProjectDetailResponse:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise NotFoundException(f"Project with ID {project_id} not found")

        authorize(db, user, "view", project)

        m_count = db.query(func.count(ProjectMember.id)).filter(ProjectMember.project_id == project.id).scalar() or 0
        t_count = db.query(func.count(Task.id)).filter(Task.project_id == project.id).scalar() or 0

        resp = ProjectDetailResponse.model_validate(project)
        resp.members_count = m_count
        resp.tasks_count = t_count
        resp.members = [ProjectMemberResponse.model_validate(m) for m in project.members]
        return resp

    @staticmethod
    def update_project(db: Session, user: User, project_id: int, data: ProjectUpdate) -> ProjectDetailResponse:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise NotFoundException(f"Project with ID {project_id} not found")

        authorize(db, user, "update", project)

        if data.name is not None:
            project.name = data.name.strip()
        if data.description is not None:
            project.description = data.description.strip() if data.description else None

        db.commit()
        db.refresh(project)
        return ProjectService.get_project_detail(db, user, project.id)

    @staticmethod
    def delete_project(db: Session, user: User, project_id: int) -> None:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise NotFoundException(f"Project with ID {project_id} not found")

        authorize(db, user, "delete", project)

        db.delete(project)
        db.commit()

    @staticmethod
    def list_members(db: Session, user: User, project_id: int) -> List[ProjectMemberResponse]:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise NotFoundException(f"Project with ID {project_id} not found")

        authorize(db, user, "view", project)
        return [ProjectMemberResponse.model_validate(m) for m in project.members]

    @staticmethod
    def add_member(db: Session, user: User, project_id: int, data: AddMemberRequest) -> ProjectMemberResponse:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise NotFoundException(f"Project with ID {project_id} not found")

        authorize(db, user, "manage_members", project)

        target_user = None
        if data.user_id:
            target_user = db.query(User).filter(User.id == data.user_id).first()
        elif data.email:
            target_user = db.query(User).filter(User.email == data.email.lower().strip()).first()
        else:
            raise BadRequestException("Either user_id or email must be provided to add a member")

        if not target_user:
            raise NotFoundException("User to be added was not found")

        existing_membership = db.query(ProjectMember).filter(
            ProjectMember.project_id == project.id,
            ProjectMember.user_id == target_user.id
        ).first()
        if existing_membership:
            raise ConflictException(f"User '{target_user.email}' is already a member of this project")

        member = ProjectMember(
            project_id=project.id,
            user_id=target_user.id
        )
        db.add(member)
        db.commit()
        db.refresh(member)
        return ProjectMemberResponse.model_validate(member)

    @staticmethod
    def remove_member(db: Session, user: User, project_id: int, target_user_id: int) -> None:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise NotFoundException(f"Project with ID {project_id} not found")

        authorize(db, user, "manage_members", project)

        if project.owner_id == target_user_id:
            raise BadRequestException("Cannot remove the project owner from project members")

        membership = db.query(ProjectMember).filter(
            ProjectMember.project_id == project.id,
            ProjectMember.user_id == target_user_id
        ).first()
        if not membership:
            raise NotFoundException("User is not a member of this project")

        db.query(Task).filter(
            Task.project_id == project.id,
            Task.assignee_id == target_user_id
        ).update({"assignee_id": None})

        db.delete(membership)
        db.commit()
