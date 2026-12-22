# Course Registration & Enrollment System (EduEnroll Pro)

A full-stack, modern SaaS-style college **Course Registration & Enrollment System** built with **Java 17**, **Spring Boot**, **Spring Data JPA**, **MySQL**, **HTML5/CSS3/JavaScript**, and **Bootstrap 5**.

---

## Features

- **Real-time Dashboard**: Dynamically computed KPIs from MySQL (Total Students, Total Courses, Total Enrollments, Available Seats, Full Courses), Chart.js enrollment & department analytics, capacity progress bars, popular courses, and recent registrations.
- **Student Management**: Full CRUD, search by ID/name/email/department, semester/department filtering, sortable & paginated tables, individual academic profile modal, and duplicate ID/email validation.
- **Course Management**: Full CRUD, department & semester filtering, capacity & seat availability progress bars, and protection against deleting courses with active enrollments.
- **Transactional Course Registration**:
  - Interactive registration workflow with live student summary, course details, and eligibility preview.
  - Prevents duplicate student-course registration, rejects full courses, prevents negative seat counts, and uses JPA `PESSIMISTIC_WRITE` row locking + MySQL unique constraints for concurrency safety.
- **Enrollment Management**: Searchable, filterable, sortable, and paginated enrollment records with detailed view modal and transactional cancellation that restores available seats.
- **Course-wise Student List**: Dedicated roster view showing faculty, total seats, enrolled count, available seats, enrollment percentage, print-friendly formatting, and **CSV export**.
- **Reports & Analytics**: Department-wise breakdown, course occupancy charts, full/available course summaries, and CSV export.
- **Settings**: Live MySQL connection & academic term status plus persistent UI table preferences.

---

## Core Java Concepts Demonstrated

1. **`ArrayList`**: Used in `StudentService`, `CourseService`, `EnrollmentService`, `DashboardService`, and `DataSeeder` to store, filter, and process student, course, and enrollment collections retrieved from MySQL.
2. **`HashMap<String, ArrayList<Student>>`**: Used in `EnrollmentService.buildCourseWiseStudentMap()` and `DashboardService` to organize and look up course-wise enrolled student lists efficiently by course code.
3. **OOP Classes & Encapsulation**: Separate models (`Student`, `Course`, `Enrollment`), services (`StudentService`, `CourseService`, `RegistrationService`, `EnrollmentService`, `DashboardService`), controllers, repositories, and DTOs.
4. **Custom Exceptions & Centralized Handling**:
   - `DuplicateRegistrationException` (`409 Conflict`)
   - `CourseFullException` (`409 Conflict`)
   - `StudentNotFoundException` (`404 Not Found`)
   - `CourseNotFoundException` (`404 Not Found`)
   - `InvalidRegistrationException` (`400 Bad Request`)
   - Handled centrally via `GlobalExceptionHandler` (`@RestControllerAdvice`).

---

## Project Structure

```text
course-registration-system/
├── database/
│   └── schema.sql
├── src/
│   ├── main/
│   │   ├── java/com/college/courseregistration/
│   │   │   ├── config/         (DataSeeder, WebConfig)
│   │   │   ├── controller/     (StudentController, CourseController, EnrollmentController, DashboardController)
│   │   │   ├── dto/            (ApiErrorResponse, CourseStudentsResponse, DashboardStatsResponse, EnrollmentRequest, EnrollmentResponse, StudentProfileResponse)
│   │   │   ├── exception/      (Custom exceptions + GlobalExceptionHandler)
│   │   │   ├── model/          (Student, Course, Enrollment, EnrollmentStatus)
│   │   │   ├── repository/     (StudentRepository, CourseRepository, EnrollmentRepository)
│   │   │   └── service/        (StudentService, CourseService, RegistrationService, EnrollmentService, DashboardService)
│   │   └── resources/
│   │       ├── static/
│   │       │   ├── assets/     (logo.svg)
│   │       │   ├── css/        (styles.css)
│   │       │   ├── js/         (api.js, app.js)
│   │       │   └── index.html
│   │       └── application.properties
│   └── test/
│       └── java/com/college/courseregistration/
│           └── RegistrationServiceTest.java
├── pom.xml
└── README.md
```

---

## Prerequisites

1. **Java Development Kit (JDK) 17+** (`java -version`)
2. **Apache Maven 3.8+** (`mvn -version`)
3. **MySQL Server 8.0+** running on `localhost:3306`

---

## Setup & Execution Instructions

### 1. Configure MySQL Credentials
Update `src/main/resources/application.properties` if your MySQL username/password differ from `root` / `root`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/course_registration_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=root
```

*(Optional)* You can also execute `database/schema.sql` directly in MySQL Workbench or the MySQL CLI to inspect/create the database schema manually.

### 2. Build & Run Unit Tests
```bash
cd course-registration-system
mvn clean test
```

### 3. Run the Spring Boot Application
```bash
mvn spring-boot:run
```

On first launch, `DataSeeder` automatically populates sample students, courses, and enrollments if the database tables are empty.

### 4. Open the Application
Open your browser and visit:
```text
http://localhost:8080
```

---

## REST API Endpoints

### Students
- `GET /api/students` (optional query params: `search`, `department`, `semester`)
- `GET /api/students/{id}`
- `GET /api/students/{id}/profile`
- `POST /api/students`
- `PUT /api/students/{id}`
- `DELETE /api/students/{id}`

### Courses
- `GET /api/courses` (optional query params: `search`, `department`, `semester`)
- `GET /api/courses/{id}`
- `POST /api/courses`
- `PUT /api/courses/{id}`
- `DELETE /api/courses/{id}`

### Enrollments & Registration
- `GET /api/enrollments` (optional query params: `search`, `courseId`, `department`, `semester`, `status`)
- `GET /api/enrollments/{id}`
- `POST /api/enrollments` (`{ "studentId": 1, "courseId": 2 }`)
- `DELETE /api/enrollments/{id}` (cancels enrollment and restores seat)
- `GET /api/courses/{id}/students` (Course-wise Student List)
- `GET /api/enrollments/course-map` (`HashMap<String, ArrayList<Student>>`)

### Dashboard & System
- `GET /api/dashboard/stats`
- `GET /api/dashboard/recent-enrollments`
- `GET /api/system/info`
