# Todo Tracker

A fullstack todo tracker built with **Java 21**, **Spring Boot 4**, **React (Vite)**, and **H2** — all containerised with Docker.

## Stack

| Layer       | Tech                                 |
|-------------|--------------------------------------|
| Backend     | Java 21, Spring Boot 4, Spring Data JPA |
| Database    | H2 (file-based, persisted via Docker volume) |
| Frontend    | React 18, Vite                       |
| Web server  | nginx (serves static + proxies API)  |
| Orchestration | Docker Compose                     |

## Project structure

```
todo-tracker/
├── backend/                 # Spring Boot application
│   ├── src/main/java/com/example/todo/
│   │   ├── TodoApplication.java
│   │   ├── controller/      # REST endpoints
│   │   ├── model/           # JPA entity
│   │   ├── repository/      # Spring Data repositories
│   │   ├── service/         # Business logic
│   │   └── config/          # CORS + exception handler
│   ├── src/main/resources/application.properties
│   ├── pom.xml
│   └── Dockerfile
├── frontend/                # React app
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── nginx.conf
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Running with Docker (recommended)

From the project root:

```bash
docker compose up --build
```

Then open:

- **App**: http://localhost:3000
- **Backend API**: http://localhost:8080/api/todos
- **H2 console**: http://localhost:8080/h2-console
  - JDBC URL: `jdbc:h2:file:/data/todos`
  - User: `sa` (no password)

To stop:

```bash
docker compose down
```

To wipe the database too:

```bash
docker compose down -v
```

## Running locally (without Docker)

### Backend

Requires JDK 21 and Maven 3.9+.

```bash
cd backend
mvn spring-boot:run
```

API listens on http://localhost:8080.

### Frontend

Requires Node.js 20+.

```bash
cd frontend
npm install
npm run dev
```

App runs at http://localhost:5173 with the Vite dev proxy forwarding `/api` to the backend.

## API endpoints

| Method | Path                    | Description           |
|--------|-------------------------|-----------------------|
| GET    | `/api/todos`            | List all todos        |
| GET    | `/api/todos/{id}`       | Get a single todo     |
| POST   | `/api/todos`            | Create a todo         |
| PUT    | `/api/todos/{id}`       | Update a todo         |
| DELETE | `/api/todos/{id}`       | Delete a todo         |
| DELETE | `/api/todos/completed`  | Delete all completed  |

### Example payload

```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": false
}
```

## Features

- Create, read, update, delete todos
- Toggle completion (with optimistic UI updates)
- Filter by All / Active / Completed
- Bulk-clear completed todos
- Stats dashboard (total / active / done)
- Server-side validation
- Persistent H2 storage across container restarts
