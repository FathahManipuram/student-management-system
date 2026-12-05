# Student Management System API

A backend REST API for managing student records with secure authentication, role-based authorization, and dual-database synchronization using MySQL and MongoDB.

## Features

- Student CRUD operations
- User registration and login
- JWT-based authentication
- Role-based access control (RBAC)
- Password hashing using bcrypt
- Repository and service design patterns
- Centralized error handling
- MySQL and MongoDB integration
- Transactional outbox pattern
- Background synchronization worker
- Automatic retry mechanism
- MongoDB reconnection strategy
- Swagger/OpenAPI documentation
- Thunder Client API testing

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | REST API framework |
| TypeScript | Type safety |
| MySQL | Primary database |
| MongoDB Atlas | Secondary database |
| Mongoose | MongoDB object modeling |
| mysql2 | MySQL database driver |
| JWT | Authentication |
| bcrypt | Password hashing |
| Swagger | API documentation |
| Thunder Client | API testing |
| Git & GitHub | Version control |

## System Architecture

The application follows a modular, layered architecture:

Client → Routes → Middleware → Controller → Service → Repository → Database

Each layer has a separate responsibility, improving maintainability, scalability, and testability.

## Dual Database Synchronization

MySQL acts as the primary source of truth, while MongoDB stores synchronized student records.

The application uses the transactional outbox pattern to maintain eventual consistency between the databases.

1. A student operation is received.
2. Student data and an outbox event are saved within the same MySQL transaction.
3. A background worker retrieves pending outbox events.
4. The corresponding operation is performed in MongoDB.
5. Successfully processed events are marked as COMPLETED.
6. Failed synchronization operations are retried according to the retry policy.

The application can continue handling MySQL operations when MongoDB is temporarily unavailable.

## Authentication and Authorization

The application uses JWT-based authentication to protect API endpoints.

### Admin

- Create students
- Retrieve students
- Update students
- Delete students

### User

- Retrieve all students
- Retrieve a student by ID

Passwords are hashed before being stored in the database. Password hashes are excluded from user API responses.

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| GET | /health | Public |
| POST | /api/users/register | Public |
| POST | /api/users/login | Public |
| POST | /api/students | Admin |
| GET | /api/students | Authenticated |
| GET | /api/students/:id | Authenticated |
| PATCH | /api/students/:id | Admin |
| DELETE | /api/students/:id | Admin |

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MySQL Server
- MongoDB instance or MongoDB Atlas
- Git

### Clone the repository

```bash
git clone https://github.com/FathahManipuram/student-management-system.git
cd student-management-system
```

### Install dependencies

```bash
npm install
```

### Environment Configuration

Create a `.env` file in the root directory and configure the following values according to the application's database configuration:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=student_management_system

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret
```

Never commit the `.env` file or real credentials to GitHub.

### Database Setup

Create the MySQL database:

```sql
CREATE DATABASE student_management_system;
```

Initialize the required tables:

- users
- students
- sync_outbox

Configure the MongoDB connection string in the environment file.

### Start the development server

```bash
npm run dev
```

### Type checking

```bash
npm run typecheck
```

### Build the application

```bash
npm run build
```

## API Documentation

Swagger UI provides interactive API documentation and endpoint testing.

```text
http://localhost:5000/api-docs
```

Protected endpoints can be accessed by logging in and supplying the JWT token through the Swagger authorization option.

## API Testing

Thunder Client is used to test:

- User registration and login
- Student CRUD operations
- JWT authentication
- Automatic JWT token storage
- Automatic student ID storage
- API response assertions

## Project Structure

```text
src/
├── config.ts/
├── docs/
├── middlewares/
├── modules/
│   ├── student/
│   ├── user/
│   └── sync/
├── shared/
├── utils/
├── app.ts
└── server.ts
```

## Future Improvements

- Schema-based request validation using Zod
- Refresh token implementation
- Pagination, filtering, and sorting
- Structured logging
- Rate limiting
- Automated unit and integration testing
- Docker containerization
- CI/CD pipeline

## Learning Outcomes

Through this project, I gained practical experience in backend development, TypeScript, relational and NoSQL databases, authentication, authorization, database transactions, eventual consistency, API documentation, and version control.

## Author

Abdul Fathah M T

MERN Stack Developer

GitHub: https://github.com/FathahManipuram/student-management-system