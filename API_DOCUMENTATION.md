# Simbiotik App API

A comprehensive NestJS-based API for managing an educational platform with admin management, course management, student registration, and enrollment features.

## Project Structure

```
src/
├── auth/
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── jwt.strategy.ts
│   └── dto/
│       └── jwt.dto.ts
├── admin/
│   ├── admin.controller.ts
│   ├── admin.service.ts
│   ├── admin.module.ts
│   ├── entities/admin.entity.ts
│   └── dto/admin.dto.ts
├── course/
│   ├── course.controller.ts
│   ├── course.service.ts
│   ├── course.module.ts
│   ├── entities/course.entity.ts
│   └── dto/course.dto.ts
├── student/
│   ├── student.controller.ts
│   ├── student.service.ts
│   ├── student.module.ts
│   ├── entities/student.entity.ts
│   └── dto/student.dto.ts
├── enrollment/
│   ├── enrollment.controller.ts
│   ├── enrollment.service.ts
│   ├── enrollment.module.ts
│   ├── entities/enrollment.entity.ts
│   └── dto/enrollment.dto.ts
├── common/
│   ├── guards/
│   │   └── jwt-auth.guard.ts
│   └── filters/
│       └── all-exceptions.filter.ts
├── app.module.ts
└── main.ts
```

## Core Features

### 1. Admin Management
- **Login**: Authenticate admin users
- **Create Admin**: Create new admin accounts
- **Manage Admin Users**: View, update, and delete admin accounts

### 2. Course Management
- **Create Courses**: Create new courses with capacity limits
- **Fetch Available Courses**: Retrieve all active courses
- **Course Information**: Get detailed course information including enrollment stats

### 3. Student Management
- **Register Students**: Create new student profiles
- **Manage Student Profiles**: Update and retrieve student information
- **Student Information**: Access detailed student profiles

### 4. Enrollment Engine
The enrollment system includes critical safeguards:
- **Prevent Duplicate Enrollments**: A student cannot enroll in the same course more than once
- **Capacity Management**: Enrollment fails gracefully if a course has reached maximum capacity
- **Enrollment Status Tracking**: Track enrollment status (active, completed, dropped)

## API Endpoints

### Admin Endpoints
```
POST   /admin/login              - Admin login
POST   /admin                     - Create new admin
GET    /admin                     - List all admins
GET    /admin/:id                - Get admin by ID
PUT    /admin/:id                - Update admin
DELETE /admin/:id                - Delete admin
```

### Course Endpoints
```
POST   /courses                   - Create new course
GET    /courses                   - List all courses
GET    /courses/:id              - Get course by ID
PUT    /courses/:id              - Update course
DELETE /courses/:id              - Delete course
```

### Student Endpoints
```
POST   /students/register        - Register new student
GET    /students                 - List all students
GET    /students/:id             - Get student by ID
PUT    /students/:id             - Update student
DELETE /students/:id             - Delete student
```

### Enrollment Endpoints
```
POST   /enrollments/enroll       - Enroll student in course
GET    /enrollments              - List all enrollments
GET    /enrollments/:id          - Get enrollment by ID
GET    /enrollments/student/:studentId - Get student's enrollments
GET    /enrollments/course/:courseId - Get course's enrollments
PUT    /enrollments/:id          - Update enrollment
DELETE /enrollments/:id          - Delete enrollment
```

### Auth Endpoints
```
POST   /auth/token               - Generate JWT token
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MySQL (v8 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd simbiotik-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your database credentials:
   ```
   DB_HOST=localhost
   DB_PORT=3306
   DB_USERNAME=root
   DB_PASSWORD=your_password
   DB_DATABASE=simbiotik_app
   NODE_ENV=development
   PORT=3000
   ```

4. **Create the database**
   ```bash
   mysql -u root -p
   CREATE DATABASE simbiotik_app;
   ```

5. **Run the application**
   ```bash
   # Development mode with auto-reload
   npm run start:dev

   # Production mode
   npm run build
   npm run start:prod
   ```

The API will be available at `http://localhost:3000`

## Usage Examples

### 1. Create a Course
```bash
curl -X POST http://localhost:3000/courses \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Introduction to Mathematics",
    "description": "Basic math concepts",
    "instructor": "John Doe",
    "maxCapacity": 30
  }'
```

### 2. Register a Student
```bash
curl -X POST http://localhost:3000/students/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@example.com",
    "firstName": "Jane",
    "lastName": "Doe",
    "phoneNumber": "+1234567890",
    "dateOfBirth": "2000-01-15"
  }'
```

### 3. Enroll Student in Course
```bash
curl -X POST http://localhost:3000/enrollments/enroll \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "uuid-of-student",
    "courseId": "uuid-of-course"
  }'
```

### 4. Get Available Courses
```bash
curl -X GET http://localhost:3000/courses
```

### 5. Get Student's Enrollments
```bash
curl -X GET http://localhost:3000/enrollments/student/{studentId}
```

## Enrollment Safeguards

The enrollment system implements two critical safeguards:

### 1. Duplicate Enrollment Prevention
When a student attempts to enroll in a course they're already enrolled in:
```json
{
  "statusCode": 409,
  "message": "Student is already enrolled in this course",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/enrollments/enroll"
}
```

### 2. Capacity Management
When a course reaches maximum capacity:
```json
{
  "statusCode": 400,
  "message": "Course has reached maximum capacity of 30 students",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/enrollments/enroll"
}
```

## Database Schema

### Admin Table
- id (UUID, Primary Key)
- email (VARCHAR, Unique)
- password (VARCHAR)
- firstName (VARCHAR)
- lastName (VARCHAR)
- isActive (BOOLEAN)
- createdAt (TIMESTAMP)
- updatedAt (TIMESTAMP)

### Course Table
- id (UUID, Primary Key)
- name (VARCHAR, Unique)
- description (TEXT)
- instructor (VARCHAR)
- maxCapacity (INT)
- enrolledCount (INT)
- isActive (BOOLEAN)
- createdAt (TIMESTAMP)
- updatedAt (TIMESTAMP)

### Student Table
- id (UUID, Primary Key)
- email (VARCHAR, Unique)
- firstName (VARCHAR)
- lastName (VARCHAR)
- phoneNumber (VARCHAR)
- dateOfBirth (DATE)
- isActive (BOOLEAN)
- createdAt (TIMESTAMP)
- updatedAt (TIMESTAMP)

### Enrollment Table
- id (UUID, Primary Key)
- studentId (UUID, Foreign Key)
- courseId (UUID, Foreign Key)
- status (ENUM: 'active', 'completed', 'dropped')
- enrolledAt (TIMESTAMP)
- updatedAt (TIMESTAMP)
- Unique Constraint: (studentId, courseId)

## Testing

Run tests using:
```bash
# Unit tests
npm run test

# Test with coverage
npm run test:cov

# End-to-end tests
npm run test:e2e

# Watch mode
npm run test:watch
```

## Validation

All DTOs include comprehensive validation:
- Email validation for admin and student endpoints
- UUID validation for enrollment endpoints
- String validation for required fields
- Positive integer validation for course capacity
- Enum validation for enrollment status

## Error Handling

The application includes a global exception filter that handles:
- HTTP exceptions with proper status codes
- Validation errors with detailed messages
- Unexpected errors with generic error response
- Timestamp and request path in all error responses

## Features to Implement

- [ ] JWT authentication strategy
- [ ] Password hashing with bcrypt
- [ ] Role-based access control (RBAC)
- [ ] Course prerequisites
- [ ] Student grades and performance tracking
- [ ] Course schedules and session management
- [ ] Notifications and email integration
- [ ] API documentation with Swagger/OpenAPI

## Development Commands

```bash
# Start development server
npm run start:dev

# Start debug mode
npm run start:debug

# Build for production
npm run build

# Run linting
npm run lint

# Format code
npm run format
```

## License

UNLICENSED

## Support

For issues or questions, please contact the development team.
