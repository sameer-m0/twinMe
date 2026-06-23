# TwinMe - Development Roadmap

This file maps out the subsequent phases of the TwinMe Personal OS application, providing design guidelines and specifications for other agents (like Claude Code) to build upon.

---

## Phase 2: Task Management & Goals System (Next Phase)

### 1. Backend Specifications

Implement packages `com.twinme.backend.task` and `com.twinme.backend.goal`.

#### Task Domain (`com.twinme.backend.task.domain.Task`)
* **Fields**: `id` (UUID), `title` (String), `description` (Text), `status` (Enum: `TODO`, `IN_PROGRESS`, `DONE`), `priority` (Enum: `LOW`, `MEDIUM`, `HIGH`), `category` (String), `deadline` (LocalDateTime), `parentTask` (ManyToOne, self-referencing for subtasks), `isRecurring` (Boolean), `recurrenceRule` (String - simple or iCal RRule).
* **Endpoints** (`/api/v1/tasks`):
  * `GET /api/v1/tasks` (support filters for status, priority, category)
  * `POST /api/v1/tasks` (with validation)
  * `PUT /api/v1/tasks/{id}`
  * `DELETE /api/v1/tasks/{id}`

#### Goals & Milestones Domain (`com.twinme.backend.goal.domain`)
* **Goal**: `id` (UUID), `title` (String), `description` (Text), `targetDate` (LocalDateTime), `milestones` (OneToMany).
* **GoalMilestone**: `id` (UUID), `title` (String), `isCompleted` (Boolean), `targetDate` (LocalDateTime), `goal` (ManyToOne).
* **Endpoints** (`/api/v1/goals`):
  * `GET /api/v1/goals`
  * `POST /api/v1/goals` (handles nested milestone array creation)
  * `PUT /api/v1/goals/{id}`
  * `DELETE /api/v1/goals/{id}`
  * `PATCH /api/v1/goals/milestones/{milestoneId}` (toggles completion status)

#### Prediction Engine
* When fetching goals, compute a calculated estimated completion date using the completion rate of milestones since creation date, projecting the remaining milestones linearly.

### 2. Frontend Specifications

* **Tasks page (`/tasks`)**:
  * Implement an interactive **Kanban Board** with columns for `Todo`, `In Progress`, and `Completed`.
  * Enable drag-and-drop or card action buttons to transition task status.
  * Form modal to add/edit tasks, specifying priority chips (low, medium, high), subtasks list, and recurrence rules.
* **Goals tracker page (`/goals`)**:
  * Build a list view showing goal cards, including milestone checklist items, progress bars (calculated as percentage of completed milestones), and completion predictions from the backend.

---

## Phase 3: Sync Engine & OAuth Integrations (Gmail, Calendar, GitHub)

### 1. Backend Specifications
* **Integrations**: Build OAuth2 login flows for external services (Google APIs for Gmail/Calendar, GitHub APIs for commits/events).
* **Domain Models**:
  * `CalendarEvent`: sync properties (title, start, end, description, externalId).
  * `EmailMessage`: metadata sync properties (subject, sender, receivedAt, snippet, status).
  * `GithubContribution`: commit details, repository name, active timestamp.
* **Sync Scheduler**: Build cron jobs using Spring Scheduler (or Redis queue) that poll external APIs every 15 minutes for new events or updates.

### 2. Frontend Specifications
* **Pages to activate**:
  * `/calendar`: Display calendar view syncing events and overlaying active tasks.
  * `/gmail`: Display inbox listing with summarization options.
  * `/github`: Display Git contribution analytics, graphs, and task recommendations based on recent code commits.

---

## Phase 4: RAG Engine & AI Chat Assistant (Digital Twin)

### 1. Database & Core RAG
* **Vector Store Setup**: Enable `pgvector` extension in PostgreSQL:
  ```sql
  CREATE EXTENSION IF NOT EXISTS vector;
  ```
* **Embeddings Schema**:
  ```sql
  CREATE TABLE embeddings (
      id UUID PRIMARY KEY,
      entity_type VARCHAR(50), -- 'document', 'note', 'task', etc.
      entity_id UUID,
      content TEXT,
      embedding vector(1536), -- 1536 for OpenAI models, 768 for Gemini
      created_at TIMESTAMP
  );
  ```
* **Document Processor**: Parse uploaded PDFs/Word files, chunk them, generate embeddings (Gemini/OpenAI), and store them.

### 2. AI Assistant Chat (`/chat`)
* **API Endpoints**: `/api/v1/chat` (receives user messages, performs a cosine-similarity RAG query in `embeddings` to fetch context, constructs system prompts, and calls the AI model API).
* **Interface**: Chat message box allowing users to query their twin (e.g., *"Summarize what I did on GitHub this week,"* or *"What are my goals for this month and which deadlines are at risk?"*).
