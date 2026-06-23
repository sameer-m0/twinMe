# TwinMe - AI-Powered Personal OS

TwinMe is a full-stack digital twin application that aggregates your personal data (tasks, goals, calendar, email, and git contributions) and provides a Retrieval-Augmented Generation (RAG) assistant to map your work habits, predict timelines, and act as your AI personal operating system.

---

## Current Status: Phase 1 Complete

We have completed the core setup, local development container stack, user registration flow, email verification layout, and sign-in capabilities. 

### Local URL Endpoints
* **React Frontend**: http://localhost:5173
* **Spring Boot Backend API**: http://localhost:8080 (Swagger/OpenAPI or base API URL)
* **pgAdmin (PostgreSQL GUI)**: http://localhost:5050 (Default email: `admin@twinme.com` / Password: `admin_password`)

---

## Project Structure

```text
twinme/
├── backend/            # Spring Boot (Java 21) REST API
│   ├── src/            # Backend Java files & Resources (application.yml, schema.sql)
│   └── pom.xml         # Maven project descriptor
├── frontend/           # Vite + React (TypeScript) SPA
│   ├── src/            # Pages, components, api client, and zustand store
│   └── package.json    # Frontend dependency list
└── docker-compose.yml  # Database services configuration (Postgres, Redis, pgAdmin)
```

---

## How to Run Locally

### 1. Prerequisites
Ensure you have the following installed:
* **Docker / Docker Compose** (Ensure the Docker daemon is running)
* **Java SDK 21**
* **Maven 3.x**
* **Node.js (LTS)** & **npm**

### 2. Step 1: Start Database Stack
Run the following in the root directory:
```bash
docker compose up -d
```
This boots:
* **PostgreSQL (with pgvector)** on port `5432` (DB: `twinme`, User: `twinme_user`, Pass: `twinme_password`)
* **Redis** on port `6379`
* **pgAdmin** on port `5050`

### 3. Step 2: Run Backend REST API
Navigate to the `/backend` folder and run:
```bash
mvn spring-boot:run
```
Tomcat will start on port `8080`.

> [!NOTE]  
> **Local Email Verification**: In local development, SMTP email sending is disabled. The system logs the generated email verification link directly in the console output. Look for a log snippet like: `http://localhost:5173/verify-email?token=<token-uuid>` and open it in your browser to activate newly created accounts.

### 4. Step 3: Run Frontend UI
Navigate to the `/frontend` folder and run:
```bash
npm install
npm run dev
```
Open http://localhost:5173/ in your browser.

---

## Technologies Used
* **Backend**: Spring Boot 3.3.0, Spring Security, Spring Data JPA, Spring Data Redis, PostgreSQL JDBC, Lombok, MapStruct, Java JWT (jjwt)
* **Frontend**: React 18, Vite, Material UI (MUI), Zustand (State), React Query, Axios, Lucide React
* **Databases**: PostgreSQL 16 (with pgvector), Redis (7-alpine)
