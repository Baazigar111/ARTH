# ARTH - Lightweight Project Management Platform

A production-ready full-stack Project Management Platform inspired by Jira and Trello, built with **FastAPI**, **Next.js (App Router)**, **PostgreSQL**, and a centralized **Policy-Based Access Control (PBAC)** engine.

---

## 1. Project Overview

The ARTH Project Management Platform is designed to help teams organize projects, assign and track tasks, and collaborate securely. Access control is strictly governed by **Policy-Based Access Control (PBAC)** rather than traditional Role-Based Access Control (RBAC), ensuring fine-grained, attribute-aware evaluation on every resource interaction.

### Key Capabilities
- **Secure Authentication**: User registration and login utilizing Argon2/bcrypt password hashing with stateless JSON Web Tokens (JWT).
- **Project Collaboration**: Create projects, view accessible projects, manage project details, and add or remove team members.
- **Task Management**: Create, update, view, and delete tasks with attributes including priority, status, assignee, and due date.
- **Search, Filtering & Pagination**: Case-insensitive substring searching across task titles and descriptions, multi-parameter filtering (by status, priority, and project ID), and offset-based pagination.
- **Dashboard & Analytics**: Real-time project and task metrics calculated specifically for the requesting user's accessible scope.
- **Centralized PBAC Engine**: Pure policy-based authorization separating access decisions from API routers and business logic.

---

## 2. Technology Choices & Justification

| Layer | Technology | Justification |
|---|---|---|
| **Backend** | Python 3.12, FastAPI | Asynchronous performance, native Pydantic validation, clean dependency injection, and automatic OpenAPI / Swagger generation. |
| **Database** | PostgreSQL 16 | Relational consistency, foreign key constraints, index support, and ACID guarantees for multi-tenant collaborative boards. |
| **ORM & Migrations** | SQLAlchemy 2.0 & Alembic | Clean declarative data models, relationship mapping, and deterministic schema version control. |
| **Authorization** | Centralized PBAC | Meets the strict requirement against static roles; dynamically evaluates subject attributes, resource states, and relational contexts. |
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS | High-performance React framework with route groups, server/client component boundaries, client-side route protection, and responsive styling. |
| **Client Communication** | Axios | Configured with interceptors for JWT injection and automated 401 token expiry handling. |
| **Containerization** | Docker & Docker Compose | Multi-stage production builds and zero-setup deployment with automated database schema migration on boot. |
| **Testing** | Pytest & HTTPX TestClient | Comprehensive test suite for authentication flows, project/task lifecycle, and both allow/deny branches of all 7 PBAC policies. |

### Why Next.js?
Next.js provides a production-grade React architecture with:
1. **App Router Route Groups**: Clear separation between `(auth)` guest flows and `(app)` protected application layouts.
2. **Built-in Middleware & Session Handling**: Clean cookie-based route guarding on navigation while maintaining backend PBAC as the definitive source of truth.
3. **Multi-Stage Standalone Build**: Minimized Docker image footprint using Next.js `output: "standalone"`.

---

## 3. Architecture & Centralized PBAC Implementation

### Centralized Authorization Layer
RBAC assigns static privileges to role labels (e.g. `Admin`, `Member`). In contrast, this application uses **Policy-Based Access Control (PBAC)** via a centralized interface:

\`\`\`python
authorize(db, user, action, resource, context=None)
\`\`\`

Neither API routers nor services contain ad-hoc permission checks. Every access check routes through `app/authorization/policy_engine.py`, delegating to isolated policy rules in `project_policies.py` and `task_policies.py`. If a policy rule evaluates to false, an `AuthorizationError` is raised, triggering HTTP 403 Forbidden (or HTTP 400 for completion validation errors).

### The 7 Mandatory PBAC Policies

| # | Policy Name | Resource | Rule & Evaluation Logic | Prohibited Response |
|---|---|---|---|---|
| **1** | **Project Visibility** | `Project` | A user can only view a project if an active record exists in `project_members` for that user and project. | HTTP 403 Forbidden |
| **2** | **Project Update** | `Project` | Only the user whose ID matches `project.owner_id` may modify project details. | HTTP 403 Forbidden |
| **3** | **Project Delete** | `Project` | Only the project owner (`project.owner_id == user.id`) may delete the project. | HTTP 403 Forbidden |
| **4** | **Task Creation** | `Project` | A user can only create a task inside a project if they are an active member of that project. | HTTP 403 Forbidden |
| **5** | **Task Update** | `Task` | A task may only be updated if `user.id == task.created_by` (Creator) OR `user.id == task.assignee_id` (Assignee). | HTTP 403 Forbidden |
| **6** | **Task Delete** | `Task` | A task can only be deleted if its status is **Todo** AND the requester is the **Project Owner**. | HTTP 403 Forbidden |
| **7** | **Task Completion** | `Task` | A task may only transition to **Completed** if an assignee exists (`task.assignee_id IS NOT NULL`) and required task info (title and description) is complete. | HTTP 400 Bad Request |

---

## 4. Database Schema

The database consists of 4 normalized tables with appropriate foreign keys, cascading constraints, and query indexes:

\`\`\`
users
├── id (PK)
├── name (VARCHAR)
├── email (VARCHAR, UNIQUE, INDEX)
├── password_hash (VARCHAR)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

projects
├── id (PK)
├── name (VARCHAR)
├── description (TEXT)
├── owner_id (FK -> users.id, ON DELETE CASCADE, INDEX)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

project_members
├── id (PK)
├── project_id (FK -> projects.id, ON DELETE CASCADE, INDEX)
├── user_id (FK -> users.id, ON DELETE CASCADE, INDEX)
├── joined_at (TIMESTAMP)
└── UNIQUE(project_id, user_id)

tasks
├── id (PK)
├── project_id (FK -> projects.id, ON DELETE CASCADE, INDEX)
├── title (VARCHAR, INDEX)
├── description (TEXT)
├── created_by (FK -> users.id, ON DELETE SET NULL, INDEX)
├── assignee_id (FK -> users.id, ON DELETE SET NULL, INDEX)
├── priority (ENUM: Low, Medium, High, INDEX)
├── status (ENUM: Todo, In Progress, Completed, INDEX)
├── due_date (TIMESTAMP)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)
\`\`\`

---

## 5. Assumptions and Trade-offs

1. **Project Owner Membership**: When a user creates a project, an owner membership record is automatically inserted into `project_members`. This satisfies Policy 1 (owner can view their project) cleanly without requiring special-case exceptions in visibility queries.
2. **Project Membership Management**: Restricted strictly to the project owner. Non-owners cannot add or remove members. The owner cannot be removed from their own project.
3. **Task Assignee Eligibility**: When assigning a task, the assignee must be an existing member of that project.
4. **Member Removal Impact**: When a member is removed from a project, any tasks assigned to them have their `assignee_id` set to `NULL` (unassigned) rather than deleting the tasks.
5. **Project Deletion Cascading**: Deleting a project cascades and deletes all associated memberships and tasks.
6. **Required Task Information (Policy 7)**: Defined as non-empty `title` and non-empty `description`. `due_date` remains optional.
7. **Task Update Rights (Policy 5)**: Adheres strictly to the specification: only the task creator or task assignee can update the task.
8. **Stateless JWT Logout**: Standard stateless JWT token discard on the client side, complemented by clearing the session cookie. This avoids introducing extra database lookup latency on every API request.
9. **Dual URLs for Docker**: The browser accesses the backend directly at `http://localhost:8000`, while any container-to-container requests utilize `http://backend:8000`.

---

## 6. Setup and Running Locally

### Prerequisites
- Docker & Docker Compose
- *Alternative for manual setup*: Python 3.12+, Node.js 20+, PostgreSQL 16+

### Quick Start with Docker Compose (Recommended)

1. Clone the repository and navigate into the folder:
   \`\`\`bash
   git clone <repo-url>
   cd arth-project-management-platform
   \`\`\`

2. Create the environment file:
   \`\`\`bash
   cp .env.example .env
   \`\`\`

3. Start all services:
   \`\`\`bash
   docker compose up --build
   \`\`\`

4. Open the application:
   - **Frontend**: [http://localhost:3000](http://localhost:3000)
   - **Backend API & Swagger Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
   - **Alternative ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## 7. Running Backend Tests

The automated test suite covers authentication, projects, task queries, pagination, and every PBAC policy (both allow and deny branches):

\`\`\`bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
pytest -v
\`\`\`

---

## 8. API Reference Overview

| Module | Method | Endpoint | Description |
|---|---|---|---|
| **Auth** | POST | `/api/auth/register` | Register a new user |
| **Auth** | POST | `/api/auth/login` | Authenticate and obtain JWT |
| **Auth** | POST | `/api/auth/logout` | Discard session |
| **Auth** | GET | `/api/auth/me` | Retrieve authenticated user profile |
| **Projects** | POST | `/api/projects` | Create a new project |
| **Projects** | GET | `/api/projects` | List projects accessible to the user |
| **Projects** | GET | `/api/projects/{id}` | Get project details (PBAC: Visibility) |
| **Projects** | PUT | `/api/projects/{id}` | Update project (PBAC: Owner only) |
| **Projects** | DELETE | `/api/projects/{id}` | Delete project (PBAC: Owner only) |
| **Members** | POST | `/api/projects/{id}/members` | Add project member (Owner only) |
| **Members** | GET | `/api/projects/{id}/members` | List project members |
| **Members** | DELETE | `/api/projects/{id}/members/{user_id}` | Remove project member (Owner only) |
| **Tasks** | POST | `/api/projects/{id}/tasks` | Create task (PBAC: Project member) |
| **Tasks** | GET | `/api/projects/{id}/tasks` | List tasks in project |
| **Tasks** | GET | `/api/tasks/{id}` | Get task details |
| **Tasks** | PUT | `/api/tasks/{id}` | Update task (PBAC: Creator or Assignee; enforces Completion rule) |
| **Tasks** | DELETE | `/api/tasks/{id}` | Delete task (PBAC: Todo status AND Owner only) |
| **Tasks** | GET | `/api/tasks` | Search, filter, and paginate tasks across accessible projects |
| **Dashboard**| GET | `/api/dashboard/stats` | Retrieve user-scoped project and task analytics |
