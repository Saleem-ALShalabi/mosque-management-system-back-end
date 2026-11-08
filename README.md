# Mosque Management System — Quran School Backend

A REST API backend for managing a **mosque Quran school**. Admins manage teachers, parents, children, classes and subjects. Teachers publish lessons, and the system is designed to track attendance, exams, Quran memorization progress and a **points-based reward system** for children.

![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?logo=jsonwebtokens&logoColor=white)

> 🚧 **Status: in active development.** Auth, users, classes, subjects and lessons are implemented. Attendance, exams, Quran progress and points are modeled in the database and are the next modules on the roadmap.

## Features

### Implemented
- **Authentication:** username/password login with **JWT** (Passport strategy) and a profile endpoint
- **Role-based access control** with four roles: `admin`, `teacher`, `parent`, `child`, enforced by a custom `@Roles()` decorator and `RolesGuard`
- **User management (admin):** create teachers, parents and children, link a child to a parent, reset passwords, activate/deactivate accounts
- **Classes:** create, update and delete classes, assign a teacher and academic year, and assign children to a class
- **Subjects:** create and update subjects, and mark a subject as ended
- **Lessons:** teachers create lessons and publish them; published lessons can be listed per subject
- **Consistent API design:**
  - Global `/api` prefix
  - Request validation with **Zod** (`nestjs-zod`)
  - A global **response interceptor** that wraps every response as `{ success, data, timestamp }`
  - A global **exception filter** for consistent error responses
  - A `@CurrentUser()` decorator for accessing the logged-in user
- **Database seeding** with a default admin account
- **Postman collection** for testing the API

### Roadmap (already modeled in the database schema)
- **Attendance** tracking per child
- **Exams** with multiple-choice questions, attempts and automatic scoring
- **Quran memorization progress:** teachers record pages memorized per child
- **Points & rewards:** children earn points from Quran pages, passing exams and completing subjects, based on configurable point standards, plus manual awards from teachers

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | NestJS, TypeScript |
| Database / ORM | PostgreSQL, Prisma (with the `pg` driver adapter) |
| Auth | Passport JWT, bcrypt |
| Validation | Zod (`nestjs-zod`) |
| Testing | Jest, Supertest |
| Code quality | ESLint, Prettier |

## Data Model

Main entities: `User`, `Child`, `Class`, `Subject`, `SubjectEnrollment`, `Lesson`, `Attendance`, `Exam`, `Question`, `ExamAttempt`, `AttemptAnswer`, `QuranProgress`, `PointTransaction`, `PointStandard`.

- A **Child** belongs to a **Class** and can be linked to a **Parent**.
- A **Subject** has **Lessons** and **Exams**; children are enrolled through **SubjectEnrollment**.
- Every point a child earns is stored as a **PointTransaction** with its source (`manual`, `quran`, `exam`, …), so the total is fully auditable.

## Project Structure

```
src/
├── auth/        # Login, JWT strategy, JWT and roles guards
├── users/       # Teachers, parents, children, parent linking
├── class/       # Classes and child assignment
├── subject/     # Subjects
├── lesson/      # Lessons and publishing
├── common/      # Decorators, global filter, response interceptor
├── prisma/      # Prisma module and service
└── main.ts
prisma/
├── schema.prisma
└── seed.ts      # Creates the default admin
postman/         # Postman collection
```

## API Overview

All routes are prefixed with `/api`.

| Module | Endpoints | Access |
|---|---|---|
| Auth | `POST /auth/login`, `GET /auth/profile` | Public / logged-in |
| Users | `POST /users/teacher`, `POST /users/parent`, `POST /users/child`, `PATCH /users/:id/assign-parent`, `GET /users`, `GET /users/:id`, `PATCH /users/:id/reset-password`, `PATCH /users/:id/toggle-active` | Admin |
| Classes | `POST /class`, `GET /class`, `GET /class/:classId`, `POST /class/:classId/children`, `PATCH /class/:classId/update`, `DELETE /class/:classId` | Admin |
| Subjects | `POST /subject`, `PATCH /subject/:subjectId`, `PATCH /subject/:subjectId/end` | Admin / Teacher |
| Lessons | `POST /lesson`, `PATCH /lesson/:lessonId/publish`, `GET /lesson/:subjectId/get-published` | Admin / Teacher |

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL

### Installation

```bash
git clone https://github.com/Saleem-ALShalabi/mosque-management-system-back-end.git
cd mosque-management-system-back-end
npm install
```

### Environment variables

Create a `.env` file in the project root:

```env
PORT=3000
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/mosque
JWT_SECRET=your_jwt_secret
```

### Database setup & run

```bash
npx prisma migrate dev     # create the database tables
npx prisma generate        # generate the Prisma client
npx prisma db seed         # create the default admin user
npm run start:dev          # start on http://localhost:3000/api
```

The seed creates an admin with username `admin`. **Change its password after the first login.**

### Tests

```bash
npm run test
npm run test:e2e
```

## Author

**Saleem Al-Shalabi** — Software Engineer
GitHub: [@Saleem-ALShalabi](https://github.com/Saleem-ALShalabi)
