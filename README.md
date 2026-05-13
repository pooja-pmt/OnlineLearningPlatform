# 🎓 LearnFlow — Online Learning Platform

A full-stack project built with **React** (frontend) and **Java Spring Boot** (backend).

---

## Project Structure

```
learnflow/
├── frontend/                  ← React app (OnlineLearningPlatform.jsx)
└── learnflow-backend/         ← Spring Boot REST API
    ├── pom.xml
    └── src/main/java/com/learnflow/
        ├── LearnFlowApplication.java
        ├── config/
        │   ├── SecurityConfig.java       ← JWT + Spring Security
        │   ├── JwtUtils.java             ← Token generation/validation
        │   ├── DataSeeder.java           ← Seeds demo data on startup
        │   └── GlobalExceptionHandler.java
        ├── controller/
        │   ├── AuthController.java       ← /api/auth/**
        │   └── CourseController.java     ← /api/courses/**
        ├── model/
        │   ├── User.java
        │   ├── Course.java
        │   ├── Lesson.java
        │   └── LessonProgress.java
        └── repository/
            ├── UserRepository.java
            ├── CourseRepository.java
            ├── LessonRepository.java
            └── LessonProgressRepository.java
```

---

## Quick Start

### 1. Database Setup (MySQL)
```sql
CREATE DATABASE learnflow_db;
```
Update `src/main/resources/application.properties` with your MySQL credentials.

### 2. Run the Backend
```bash
cd learnflow-backend
mvn spring-boot:run
```
Server starts on **http://localhost:8080**

On first run, `DataSeeder` automatically creates:
- Demo student: `student@demo.com` / `demo123`
- Demo admin: `admin@demo.com` / `admin123`
- 6 seed courses with lessons

### 3. Run the Frontend
The React component (`OnlineLearningPlatform.jsx`) is self-contained.
- Open it in Claude.ai as a JSX artifact, OR
- Drop it into a Vite/CRA project and update the API base URL

---

## API Reference

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | None | Create student account |
| POST | `/api/auth/login` | None | Returns JWT token |
| GET  | `/api/auth/me` | Bearer | Get current user profile |

**Login Request:**
```json
{ "email": "student@demo.com", "password": "demo123" }
```
**Login Response:**
```json
{ "token": "eyJ...", "id": 1, "name": "Alex Johnson", "email": "...", "role": "STUDENT" }
```

---

### Courses (Public Read)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/courses` | Optional | List all courses |
| GET | `/api/courses?search=react` | Optional | Search courses |
| GET | `/api/courses?category=Frontend` | Optional | Filter by category |
| GET | `/api/courses?level=Beginner` | Optional | Filter by level |
| GET | `/api/courses/{id}` | Optional | Get course details |
| POST | `/api/courses` | ADMIN | Create course |
| PUT | `/api/courses/{id}` | ADMIN | Update course |
| DELETE | `/api/courses/{id}` | ADMIN | Delete course |

**Create Course Request (Admin):**
```json
{
  "title": "New Course",
  "instructor": "Dr. Example",
  "category": "Frontend",
  "level": "Beginner",
  "duration": "8 hours",
  "thumbnail": "🚀",
  "lessons": [
    { "title": "Intro", "duration": "30 min", "orderIndex": 0 }
  ]
}
```

---

### Enrollment & Progress
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/courses/{id}/enroll` | Bearer | Enroll in a course |
| GET  | `/api/courses/my-courses` | Bearer | Get enrolled courses |
| POST | `/api/courses/{cId}/lessons/{lId}/progress` | Bearer | Mark lesson complete |
| GET  | `/api/courses/{courseId}/progress` | Bearer | Get course progress |

**Mark Lesson Complete:**
```json
{ "lessonId": 1, "completed": true }
```

**Progress Response:**
```json
{
  "courseId": 1,
  "totalLessons": 5,
  "completedLessons": 3,
  "progressPercent": 60,
  "completedLessonIds": [1, 2, 3]
}
```

---

## Frontend Features

| Feature | Status |
|---------|--------|
| User registration & login | ✅ |
| Mock JWT auth (localStorage) | ✅ |
| Course browsing with search/filter | ✅ |
| Course detail with lesson list | ✅ |
| Enroll button & enrollment tracking | ✅ |
| My Courses dashboard | ✅ |
| Progress tracking (checkboxes) | ✅ |
| Progress bar per course | ✅ |
| Certificate modal on completion | ✅ |
| Admin panel (add/edit/delete courses) | ✅ |
| Video player (iframe, YouTube-ready) | ✅ |
| Responsive design | ✅ |
| Toast notifications | ✅ |
| LocalStorage persistence | ✅ |

---

## Connecting Frontend to Backend

In the React component, add an API service layer:

```javascript
const API_BASE = "http://localhost:8080/api";

// Login
const res = await fetch(`${API_BASE}/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password })
});
const { token, ...user } = await res.json();
localStorage.setItem("token", token);

// Authenticated request
const courses = await fetch(`${API_BASE}/courses`, {
  headers: { "Authorization": `Bearer ${token}` }
}).then(r => r.json());
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, LocalStorage |
| Backend | Java 17, Spring Boot 3.2 |
| Security | Spring Security, JWT (jjwt) |
| ORM | Spring Data JPA, Hibernate |
| Database | MySQL 8 (H2 for tests) |
| Build | Maven |

---

## Milestones (from project guide)

- [x] Phase 1: Folder structure + mock course data
- [x] Phase 2: Course listing and detail pages
- [x] Phase 3: Enrollment system + My Courses dashboard
- [x] Phase 4: Progress tracking + lesson completion
- [x] Phase 5: Search/filter, responsive design, persistent storage
- [x] Bonus: Mock auth, certificate generation, admin panel
