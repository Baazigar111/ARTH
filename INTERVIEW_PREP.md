# Complete Interview Preparation Handbook

Welcome to the comprehensive interview preparation guide for the **ARTH Project Management Platform**. This guide explains every concept, architecture choice, file, PBAC policy, and Next.js pattern in plain English with 40+ likely interview questions and model answers.

---

## 1. End-to-End Request Flow (From Next.js to PostgreSQL and Back)

Imagine a user clicks **"Create Project"** in the browser:
1. **User Action**: The user enters a project name and clicks submit on the Next.js page (`frontend/src/app/(app)/projects/page.tsx`).
2. **Client Request**: The form invokes `projectService.createProject()`. The centralized Axios client attaches the stored JWT bearer token in the `Authorization` header (`Bearer <token>`).
3. **CORS & Middleware**: The request hits the FastAPI app (`backend/app/main.py`), passes through the CORS middleware, and arrives at the route definition in `backend/app/routers/projects.py`.
4. **Dependency Injection & Authentication**:
   - FastAPI invokes `get_current_user` dependency (`backend/app/core/dependencies.py`).
   - The dependency decodes the JWT using the secret key and algorithm (`HS256`), verifies it has not expired, extracts `sub` (user email), queries PostgreSQL via SQLAlchemy, and returns the current `User` instance.
   - FastAPI also injects an active database `Session` via `get_db` (`backend/app/database/connection.py`).
5. **Business Logic & Persistence**:
   - `ProjectService.create_project` creates the new `Project` record with `owner_id = current_user.id`.
   - It also automatically creates a `ProjectMember` record linking `current_user.id` to the project so visibility policies work seamlessly.
   - The session commits to PostgreSQL and flushes the ID.
6. **Response Serialization**: The project object is serialized into a Pydantic `ApiResponse[ProjectResponse]` schema and returned as JSON (status code 201 Created).
7. **UI Update**: Next.js receives the 201 response, refreshes the project list state, closes the modal, and renders the updated list.

---

## 2. Directory Structure & File Responsibilities

### Backend (`/backend`)
- **`app/main.py`**: FastAPI entry point; registers CORS middleware, centralized exception handlers, and API routers.
- **`app/core/config.py`**: Pydantic `BaseSettings` reading environment variables (`DATABASE_URL`, `SECRET_KEY`, etc.).
- **`app/core/security.py`**: Password hashing routines (`pwd_context` using Argon2/bcrypt) and JWT encode/decode functions.
- **`app/core/dependencies.py`**: FastAPI dependencies (`get_current_user`) for route protection and token extraction.
- **`app/core/exceptions.py`**: Custom exception hierarchy (`AppException`, `ForbiddenException`, `NotFoundException`, `BadRequestException`, `ConflictException`).
- **`app/database/base.py`**: Declarative Base for SQLAlchemy models.
- **`app/database/connection.py`**: Database engine setup, `sessionmaker`, and the `get_db` generator dependency.
- **`app/models/`**: SQLAlchemy table definitions (`user.py`, `project.py`, `project_member.py`, `task.py`).
- **`app/schemas/`**: Pydantic models for incoming request validation and response serialization.
- **`app/routers/`**: HTTP controllers (`auth.py`, `projects.py`, `tasks.py`, `dashboard.py`). They receive requests, delegate to services, and return responses.
- **`app/services/`**: Business logic layer (`auth_service.py`, `project_service.py`, `task_service.py`).
- **`app/authorization/`**: Centralized PBAC module.
  - `policy_engine.py`: Defines `authorize(db, user, action, resource, context)`.
  - `project_policies.py`: Evaluates project visibility, updates, deletion, task creation, and member management.
  - `task_policies.py`: Evaluates task visibility, updates, deletion, and completion criteria.
  - `authorization_errors.py`: Custom `AuthorizationError` exceptions with policy names and clear failure messages.
- **`tests/`**: Pytest test suite covering authentication, PBAC policies (allow & deny), project/task lifecycle, and queries.
- **`alembic/`**: Database migrations tracking table creation, constraints, and indexes.

### Frontend (`/frontend`)
- **`src/app/(auth)/`**: Route group for unauthenticated flows (`/login`, `/register`).
- **`src/app/(app)/`**: Route group for authenticated views sharing a common layout with top `Navbar` and side `Sidebar` (`/dashboard`, `/projects`, `/tasks`).
- **`src/app/api/auth/session/route.ts`**: Next.js route handler setting and clearing authentication cookies.
- **`src/middleware.ts`**: Next.js edge middleware checking auth cookie existence and redirecting unauthorized users.
- **`src/context/AuthContext.tsx`**: React context storing global user authentication state.
- **`src/services/`**: Modular Axios service layer (`authService`, `projectService`, `taskService`, `dashboardService`).
- **`src/types/index.ts`**: TypeScript interfaces matching backend response models.

---

## 3. Deep Dive: Key Concepts in THIS Implementation

### A. RBAC vs. PBAC
- **What is RBAC?** Role-Based Access Control assigns permissions to static role strings (e.g., `Admin`, `Member`, `Viewer`). Users are granted roles, and endpoints check `if "admin" in user.roles`.
- **What is PBAC?** Policy-Based Access Control evaluates attributes dynamically:
  - **Subject attributes**: Who is requesting? (`user.id`)
  - **Resource attributes**: What state is the resource in? (`task.status`, `project.owner_id`)
  - **Relational attributes**: Is the user a member of the project? Did they create this specific task? Are they assigned to it?
- **Why is PBAC better for this project?** A user might be an owner of Project A, but merely a regular member of Project B, and an assignee on Task 1 while completely unrelated to Task 2. PBAC models this naturally without requiring separate role assignments per resource.

### B. The 7 Mandatory PBAC Policies
1. **Project Visibility**: Only project members can view project details. (Evaluated in `ProjectPolicies.can_view_project`).
2. **Project Update**: Only the project owner (`project.owner_id == user.id`) can update project name/description.
3. **Project Delete**: Only the project owner can delete the project.
4. **Task Creation**: Only members of a project can create tasks within that project.
5. **Task Update**: Only the task creator (`created_by == user.id`) OR the assigned member (`assignee_id == user.id`) can edit task details.
6. **Task Delete**: Both conditions must be met: status must be **Todo**, and the requester must be the **Project Owner**.
7. **Task Completion**: A task can only transition to **Completed** if an assignee is present and required fields (title and description) are non-empty.

### C. Search, Filter & Pagination Query
Implemented in `TaskService.query_tasks`:
- Uses a subquery to select only project IDs where the user is a registered member (`ProjectMember.user_id == user.id`).
- Applies optional filters: `status`, `priority`, and `project_id`.
- For `search`, uses case-insensitive partial matching (`ilike` on `Task.title` and `Task.description`).
- Performs a count on the filtered query for `total_records`, calculates `total_pages`, applies offset `(page - 1) * limit`, and returns paginated records.

---

## 4. Next.js App Router Architecture

- **Server vs. Client Components**:
  - Pages with interactive states (forms, search inputs, modal toggles, dropdowns) use `"use client"`.
  - Static wrappers and layouts render server-side for fast initial rendering.
- **Middleware Route Protection**:
  - `middleware.ts` runs at the Next.js edge. If no `token` cookie is detected, navigation to `/dashboard`, `/projects`, or `/tasks` redirects immediately to `/login`.
  - If a logged-in user visits `/login` or `/register`, they are redirected to `/dashboard`.
- **HttpOnly vs. Accessible Cookie**:
  - While HttpOnly cookies provide maximum XSS resistance, storing the token in a standard secure cookie allows Axios in the browser to inject the Bearer token header directly into cross-origin backend API calls.
  - In production, setting up Next.js API rewrites allows cookies to be strictly HttpOnly while avoiding CORS preflight checks.

---

## 5. Topics to Study Before the Interview

- [ ] **FastAPI & Python**: ASGI, Uvicorn, Pydantic v2 schemas, Dependency Injection (`Depends`), Yield fixtures, Alembic migration cycles.
- [ ] **SQL & PostgreSQL**: ACID properties, Indexing strategies (`email`, `project_id`, `status`), Cascading deletes vs. Set Null on foreign keys, Many-to-many junction tables.
- [ ] **Authentication & Security**: JWT anatomy (Header, Payload, Signature), Symmetric (`HS256`) vs. Asymmetric (`RS256`), Password hashing salts and work factors (Argon2 / bcrypt).
- [ ] **PBAC**: Attribute-based evaluation, decoupling authz from business logic, centralized policy engines.
- [ ] **Next.js & React**: App Router directory layout, Route groups `(folder)`, Edge middleware, Client vs. Server Components, hydration.
- [ ] **Docker & DevOps**: Multi-stage builds, container networking (`localhost` vs. container service names), persistent named volumes, health checks.

---

## 6. 40+ Likely Interview Questions with Model Answers

### Architecture & Design
1. **Q: Why did you separate routers from services in FastAPI?**
   *A:* Routers handle HTTP-specific logic (query parameters, status codes, request parsing). Services contain reusable core business logic and database interactions. This separation makes unit testing easier and prevents HTTP concerns from leaking into domain operations.

2. **Q: How does centralized PBAC differ from putting authorization checks in routers?**
   *A:* Scattering `if user.id != project.owner_id` checks across routers leads to code duplication, inconsistent security audits, and accidental bypasses. A centralized `authorize(db, user, action, resource)` interface guarantees a single source of truth for security rules.

3. **Q: What is the benefit of the `project_members` junction table?**
   *A:* It models the many-to-many relationship between users and projects. It also enforces a unique composite constraint `UNIQUE(project_id, user_id)` to prevent duplicate memberships.

4. **Q: Why did you automatically add the project owner as a member upon project creation?**
   *A:* It keeps the visibility policy uniform. Every project query simply filters by `project_members.user_id == user.id` without requiring an `OR project.owner_id == user.id` clause.

5. **Q: Why was `ON DELETE SET NULL` chosen for `tasks.assignee_id`?**
   *A:* If a team member leaves or is removed from a project, the work still exists and should remain in the project backlog as unassigned work rather than deleting the task.

6. **Q: Why was `ON DELETE CASCADE` chosen for `projects`?**
   *A:* A project is the root aggregate for its tasks and memberships. When an owner explicitly deletes a project, retaining orphan tasks would cause data corruption.

### Backend & Python
7. **Q: How does FastAPI's Dependency Injection (`Depends`) work?**
   *A:* FastAPI inspects function signatures for `Depends()`. When a route is called, FastAPI executes the dependency hierarchy first, passing results as arguments. For database sessions, `get_db()` uses Python's `yield` pattern to open a session and guarantee it closes after the response finishes.

8. **Q: How are database transactions handled in your services?**
   *A:* Operations perform necessary modifications on the session. `db.commit()` commits the transaction, and `db.refresh(instance)` reloads generated attributes like IDs and timestamps. In tests, transactions are rolled back after each test case.

9. **Q: Why did you use Pydantic `from_attributes = True`?**
   *A:* In Pydantic v2, `from_attributes = True` (formerly `orm_mode = True` in v1) instructs Pydantic to extract data from attributes on SQLAlchemy model instances rather than dictionary keys.

10. **Q: How do you prevent SQL injection?**
    *A:* By using SQLAlchemy's ORM and parameterized queries rather than raw SQL string concatenation.

11. **Q: How did you implement centralized error handling?**
    *A:* By subclassing a base `AppException` and registering custom exception handlers on the FastAPI instance. Any domain error raises an `AppException`, returning a standardized JSON error payload without leaking server internals.

12. **Q: What is the purpose of Alembic?**
    *A:* Alembic provides version control for the database schema. Rather than executing manual `ALTER TABLE` statements, migrations are written as deterministic Python scripts executed sequentially.

### Authentication & Authorization
13. **Q: What is inside a JWT payload in this project?**
    *A:* The subject `sub` (user's email), `id` (user's ID), `exp` (expiration timestamp), and `iat` (issued at).

14. **Q: Why should sensitive data like passwords never be placed in a JWT?**
    *A:* JWT payloads are only Base64URL-encoded, not encrypted. Anyone with access to the token can decode and view its contents.

15. **Q: What happens if an expired JWT is sent?**
    *A:* `jose.jwt.decode` raises `ExpiredSignatureError`. The dependency catches this and raises HTTP 401 Unauthorized with a clear error message.

16. **Q: How does logout work in your implementation?**
    *A:* Because JWTs are stateless, the backend provides an `/api/auth/logout` endpoint, and the client removes the token from memory, clears the authentication cookie, and redirects to `/login`.

17. **Q: What would you do if you needed immediate server-side revocation?**
    *A:* Implement a Redis blocklist storing revoked token JTI identifiers with a TTL equal to the token's remaining lifespan.

18. **Q: Explain how Policy 6 (Task Delete) is verified.**
    *A:* The policy checks two independent attributes: `task.status == TaskStatus.TODO` AND `project.owner_id == user.id`. If the task is In Progress or Completed, or if the requester is anyone other than the project owner, it is rejected with HTTP 403.

19. **Q: Explain how Policy 7 (Task Completion) is verified.**
    *A:* Before status changes to `Completed`, the engine verifies `task.assignee_id is not None` and checks that `title` and `description` are non-empty strings. If any condition fails, an `AuthorizationError` is raised with HTTP 400.

### Next.js & Frontend
20. **Q: What is the difference between `(auth)` and `(app)` folders in Next.js?**
    *A:* Parentheses define Route Groups. They organize routes logically without affecting the public URL pathname. `(auth)` contains unauthenticated pages with a clean layout, while `(app)` provides the authenticated layout with a navbar and sidebar.

21. **Q: How does Next.js middleware protect routes?**
    *A:* `middleware.ts` runs on the Edge runtime before matching routes. It checks for the existence of the `token` cookie. If absent on a protected route, it immediately redirects the user to `/login`.

22. **Q: Why is frontend route protection not enough on its own?**
    *A:* Frontend routing is strictly a user-experience enhancement. Any attacker can bypass client checks using curl or Postman. The backend PBAC layer is the true security boundary.

23. **Q: What is `output: "standalone"` in `next.config.mjs`?**
    *A:* It tells Next.js during `next build` to trace package dependencies and output only the necessary files into `.next/standalone`, allowing a production Docker container to run without the heavy `node_modules` folder.

24. **Q: Why did you use an Axios response interceptor?**
    *A:* To automatically detect HTTP 401 Unauthorized responses. If a user's token expires while they are browsing, the interceptor clears client storage and redirects them to `/login`.

25. **Q: How did you implement loading and error states in Next.js?**
    *A:* Next.js App Router automatically uses `loading.tsx` as a React Suspense fallback during page transitions, and `error.tsx` as an Error Boundary to catch unhandled errors.

### Docker & Deployment
26. **Q: Why do we need two different backend URLs in Docker?**
    *A:* Code running in the user's browser needs `http://localhost:8000` to reach the exposed host port. Code running inside the Next.js container (during SSR) needs `http://backend:8000` to reach the backend service via the Docker internal network.

27. **Q: What is a multi-stage Docker build?**
    *A:* It separates the build environment (which needs compilers, devDependencies, and build tools) from the final runtime environment. This produces smaller, more secure container images.

28. **Q: How is the database health check configured in Docker Compose?**
    *A:* It executes `pg_isready` inside the PostgreSQL container. The backend service specifies `condition: service_healthy` so it only starts after the database is ready to accept connections.

29. **Q: How are migrations applied automatically on startup in Docker?**
    *A:* The backend `Dockerfile` runs `sh -c "alembic upgrade head && uvicorn app.main:app ..."`. This guarantees the database schema is up-to-date before the API server boots.

30. **Q: What is the purpose of Docker persistent volumes?**
    *A:* Containers are ephemeral; any files written inside them are lost when restarted. A persistent named volume (`postgres_data`) maps PostgreSQL's data directory to the host system so data persists across container restarts.

### Database & Indexing
31. **Q: What indexes did you create and why?**
    *A:*
    - `users.email`: For fast login and registration lookups.
    - `project_members.project_id` & `user_id`: For fast PBAC membership checks.
    - `tasks.project_id`: For listing tasks in a project.
    - `tasks.status` & `tasks.priority`: To accelerate multi-criteria filtering.
    - `tasks.created_by` & `tasks.assignee_id`: For fast PBAC ownership/assignment checks.

32. **Q: What is the time complexity of the search query?**
    *A:* With `ilike '%search%'`, PostgreSQL performs a sequential scan unless trigram GIN indexes (`pg_trgm`) are configured. For larger datasets, creating a GIN index on `(title gin_trgm_ops)` would provide $O(\log N)$ search times.

### Testing
33. **Q: What is the difference between unit tests and API integration tests?**
    *A:* Unit tests test isolated functions in-memory with mocked dependencies. API integration tests (using FastAPI `TestClient`) send actual HTTP requests through the middleware, router, PBAC engine, and database layer to verify end-to-end correctness.

34. **Q: How did you test PBAC deny conditions?**
    *A:* For every policy, the test suite attempts the prohibited action (e.g., non-member creating a task, non-owner deleting a project, deleting an In Progress task) and asserts that the response returns HTTP 403 or HTTP 400.

35. **Q: How do you ensure tests run in isolation?**
    *A:* `conftest.py` wraps each test case in a database transaction that rolls back at test completion, ensuring tests do not pollute each other's data.

### System Scaling & Future Improvements
36. **Q: How would you scale the PBAC engine if policies grow complex?**
    *A:* Adopt an external authorization engine like Open Policy Agent (OPA) with Rego policies, or store policy configuration rules in JSON/YAML schema files.

37. **Q: How would you handle real-time task updates across multiple users?**
    *A:* Integrate WebSockets with a Redis Pub/Sub backplane. When a task status changes, the backend publishes an event to Redis, which pushes the update to all connected clients in that project room.

38. **Q: How would you scale database read traffic?**
    *A:* Configure PostgreSQL read replicas for `GET` queries (dashboard statistics, task listings) and route writes (`POST`, `PUT`, `DELETE`) to the primary database.

39. **Q: How would you protect the API from brute force attacks?**
    *A:* Implement rate limiting (e.g., with `slowapi` or Redis token bucket) on `/api/auth/login` and `/api/auth/register`.

40. **Q: How would you handle background jobs like email notifications for approaching task deadlines?**
    *A:* Use Celery or ARQ with Redis as a message broker to run scheduled cron workers.
