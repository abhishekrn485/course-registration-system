# Course Registration & Enrollment System — Complete Java Source Code

Total Java Files: **32**

## Table of Contents
1. `src/main/java/com/college/courseregistration/CourseRegistrationApplication.java`
2. `src/main/java/com/college/courseregistration/model/Course.java`
3. `src/main/java/com/college/courseregistration/model/Enrollment.java`
4. `src/main/java/com/college/courseregistration/model/EnrollmentStatus.java`
5. `src/main/java/com/college/courseregistration/model/Student.java`
6. `src/main/java/com/college/courseregistration/exception/CourseFullException.java`
7. `src/main/java/com/college/courseregistration/exception/CourseNotFoundException.java`
8. `src/main/java/com/college/courseregistration/exception/DuplicateRegistrationException.java`
9. `src/main/java/com/college/courseregistration/exception/GlobalExceptionHandler.java`
10. `src/main/java/com/college/courseregistration/exception/InvalidRegistrationException.java`
11. `src/main/java/com/college/courseregistration/exception/StudentNotFoundException.java`
12. `src/main/java/com/college/courseregistration/repository/CourseRepository.java`
13. `src/main/java/com/college/courseregistration/repository/EnrollmentRepository.java`
14. `src/main/java/com/college/courseregistration/repository/StudentRepository.java`
15. `src/main/java/com/college/courseregistration/dto/ApiErrorResponse.java`
16. `src/main/java/com/college/courseregistration/dto/CourseStudentsResponse.java`
17. `src/main/java/com/college/courseregistration/dto/DashboardStatsResponse.java`
18. `src/main/java/com/college/courseregistration/dto/EnrollmentRequest.java`
19. `src/main/java/com/college/courseregistration/dto/EnrollmentResponse.java`
20. `src/main/java/com/college/courseregistration/dto/StudentProfileResponse.java`
21. `src/main/java/com/college/courseregistration/service/CourseService.java`
22. `src/main/java/com/college/courseregistration/service/DashboardService.java`
23. `src/main/java/com/college/courseregistration/service/EnrollmentService.java`
24. `src/main/java/com/college/courseregistration/service/RegistrationService.java`
25. `src/main/java/com/college/courseregistration/service/StudentService.java`
26. `src/main/java/com/college/courseregistration/controller/CourseController.java`
27. `src/main/java/com/college/courseregistration/controller/DashboardController.java`
28. `src/main/java/com/college/courseregistration/controller/EnrollmentController.java`
29. `src/main/java/com/college/courseregistration/controller/StudentController.java`
30. `src/main/java/com/college/courseregistration/config/DataSeeder.java`
31. `src/main/java/com/college/courseregistration/config/WebConfig.java`
32. `src/test/java/com/college/courseregistration/RegistrationServiceTest.java`

---

## 1. `src/main/java/com/college/courseregistration/CourseRegistrationApplication.java`

```java
package com.college.courseregistration;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main entry point for the Course Registration & Enrollment System.
 */
@SpringBootApplication
public class CourseRegistrationApplication {

    public static void main(String[] args) {
        SpringApplication.run(CourseRegistrationApplication.class, args);
    }
}
```

## 2. `src/main/java/com/college/courseregistration/model/Course.java`

```java
package com.college.courseregistration.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

/**
 * JPA Entity representing an academic course with seat capacity tracking.
 */
@Entity
@Table(
    name = "courses",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_courses_course_code", columnNames = "course_code")
    },
    indexes = {
        @Index(name = "idx_courses_department", columnList = "department"),
        @Index(name = "idx_courses_semester", columnList = "semester")
    }
)
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Course code is required")
    @Size(max = 30, message = "Course code must not exceed 30 characters")
    @Column(name = "course_code", nullable = false, length = 30)
    private String courseCode;

    @NotBlank(message = "Course name is required")
    @Size(max = 150, message = "Course name must not exceed 150 characters")
    @Column(name = "course_name", nullable = false, length = 150)
    private String courseName;

    @NotBlank(message = "Department is required")
    @Size(max = 100, message = "Department must not exceed 100 characters")
    @Column(name = "department", nullable = false, length = 100)
    private String department;

    @NotBlank(message = "Faculty name is required")
    @Size(max = 120, message = "Faculty name must not exceed 120 characters")
    @Column(name = "faculty_name", nullable = false, length = 120)
    private String facultyName;

    @Size(max = 2000, message = "Course description must not exceed 2000 characters")
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @NotNull(message = "Maximum seats is required")
    @Min(value = 1, message = "Maximum seats must be at least 1")
    @Max(value = 1000, message = "Maximum seats must not exceed 1000")
    @Column(name = "max_seats", nullable = false)
    private Integer maxSeats;

    @Min(value = 0, message = "Available seats cannot be negative")
    @Column(name = "available_seats", nullable = false)
    private Integer availableSeats;

    @NotNull(message = "Semester is required")
    @Min(value = 1, message = "Semester must be at least 1")
    @Max(value = 8, message = "Semester must not exceed 8")
    @Column(name = "semester", nullable = false)
    private Integer semester;

    @NotNull(message = "Credits is required")
    @Min(value = 1, message = "Credits must be at least 1")
    @Max(value = 10, message = "Credits must not exceed 10")
    @Column(name = "credits", nullable = false)
    private Integer credits;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public Course() {
    }

    public Course(String courseCode, String courseName, String department, String facultyName,
                  String description, Integer maxSeats, Integer availableSeats,
                  Integer semester, Integer credits) {
        this.courseCode = courseCode;
        this.courseName = courseName;
        this.department = department;
        this.facultyName = facultyName;
        this.description = description;
        this.maxSeats = maxSeats;
        this.availableSeats = availableSeats;
        this.semester = semester;
        this.credits = credits;
    }

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.availableSeats == null && this.maxSeats != null) {
            this.availableSeats = this.maxSeats;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getFacultyName() {
        return facultyName;
    }

    public void setFacultyName(String facultyName) {
        this.facultyName = facultyName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getMaxSeats() {
        return maxSeats;
    }

    public void setMaxSeats(Integer maxSeats) {
        this.maxSeats = maxSeats;
    }

    public Integer getAvailableSeats() {
        return availableSeats;
    }

    public void setAvailableSeats(Integer availableSeats) {
        this.availableSeats = availableSeats;
    }

    public Integer getSemester() {
        return semester;
    }

    public void setSemester(Integer semester) {
        this.semester = semester;
    }

    public Integer getCredits() {
        return credits;
    }

    public void setCredits(Integer credits) {
        this.credits = credits;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
```

## 3. `src/main/java/com/college/courseregistration/model/Enrollment.java`

```java
package com.college.courseregistration.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * JPA Entity representing a student's enrollment in a course.
 */
@Entity
@Table(
    name = "enrollments",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_enrollments_student_course", columnNames = {"student_id", "course_id"})
    },
    indexes = {
        @Index(name = "idx_enrollments_status", columnList = "status"),
        @Index(name = "idx_enrollments_date", columnList = "enrollment_date"),
        @Index(name = "idx_enrollments_course_status", columnList = "course_id, status")
    }
)
public class Enrollment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "student_id", nullable = false, foreignKey = @ForeignKey(name = "fk_enrollments_student"))
    private Student student;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "course_id", nullable = false, foreignKey = @ForeignKey(name = "fk_enrollments_course"))
    private Course course;

    @Column(name = "enrollment_date", nullable = false)
    private LocalDateTime enrollmentDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private EnrollmentStatus status;

    public Enrollment() {
    }

    public Enrollment(Student student, Course course, LocalDateTime enrollmentDate, EnrollmentStatus status) {
        this.student = student;
        this.course = course;
        this.enrollmentDate = enrollmentDate;
        this.status = status;
    }

    @PrePersist
    protected void onCreate() {
        if (this.enrollmentDate == null) {
            this.enrollmentDate = LocalDateTime.now();
        }
        if (this.status == null) {
            this.status = EnrollmentStatus.ENROLLED;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }

    public Course getCourse() {
        return course;
    }

    public void setCourse(Course course) {
        this.course = course;
    }

    public LocalDateTime getEnrollmentDate() {
        return enrollmentDate;
    }

    public void setEnrollmentDate(LocalDateTime enrollmentDate) {
        this.enrollmentDate = enrollmentDate;
    }

    public EnrollmentStatus getStatus() {
        return status;
    }

    public void setStatus(EnrollmentStatus status) {
        this.status = status;
    }
}
```

## 4. `src/main/java/com/college/courseregistration/model/EnrollmentStatus.java`

```java
package com.college.courseregistration.model;

/**
 * Registration status for a student's course enrollment.
 */
public enum EnrollmentStatus {
    ENROLLED,
    CANCELLED
}
```

## 5. `src/main/java/com/college/courseregistration/model/Student.java`

```java
package com.college.courseregistration.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * JPA Entity representing a college student.
 */
@Entity
@Table(
    name = "students",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_students_student_code", columnNames = "student_code"),
        @UniqueConstraint(name = "uk_students_email", columnNames = "email")
    },
    indexes = {
        @Index(name = "idx_students_department", columnList = "department"),
        @Index(name = "idx_students_name", columnList = "name")
    }
)
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Student ID is required")
    @Size(max = 30, message = "Student ID must not exceed 30 characters")
    @Column(name = "student_code", nullable = false, length = 30)
    private String studentCode;

    @NotBlank(message = "Full name is required")
    @Size(max = 120, message = "Full name must not exceed 120 characters")
    @Column(name = "name", nullable = false, length = 120)
    private String name;

    @NotBlank(message = "Email address is required")
    @Email(message = "Please enter a valid email address")
    @Size(max = 150, message = "Email must not exceed 150 characters")
    @Column(name = "email", nullable = false, length = 150)
    private String email;

    @NotBlank(message = "Phone number is required")
    @Size(max = 25, message = "Phone number must not exceed 25 characters")
    @Column(name = "phone", nullable = false, length = 25)
    private String phone;

    @NotBlank(message = "Department is required")
    @Size(max = 100, message = "Department must not exceed 100 characters")
    @Column(name = "department", nullable = false, length = 100)
    private String department;

    @NotNull(message = "Semester is required")
    @Min(value = 1, message = "Semester must be at least 1")
    @Max(value = 8, message = "Semester must not exceed 8")
    @Column(name = "semester", nullable = false)
    private Integer semester;

    @NotBlank(message = "Gender is required")
    @Size(max = 20, message = "Gender must not exceed 20 characters")
    @Column(name = "gender", nullable = false, length = 20)
    private String gender;

    @NotNull(message = "Date of birth is required")
    @Past(message = "Date of birth must be in the past")
    @Column(name = "date_of_birth", nullable = false)
    private LocalDate dateOfBirth;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public Student() {
    }

    public Student(String studentCode, String name, String email, String phone,
                   String department, Integer semester, String gender, LocalDate dateOfBirth) {
        this.studentCode = studentCode;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.department = department;
        this.semester = semester;
        this.gender = gender;
        this.dateOfBirth = dateOfBirth;
    }

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getStudentCode() {
        return studentCode;
    }

    public void setStudentCode(String studentCode) {
        this.studentCode = studentCode;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public Integer getSemester() {
        return semester;
    }

    public void setSemester(Integer semester) {
        this.semester = semester;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
```

## 6. `src/main/java/com/college/courseregistration/exception/CourseFullException.java`

```java
package com.college.courseregistration.exception;

/**
 * Thrown when a student attempts to register for a course with zero available seats.
 */
public class CourseFullException extends RuntimeException {
    public CourseFullException(String message) {
        super(message);
    }
}
```

## 7. `src/main/java/com/college/courseregistration/exception/CourseNotFoundException.java`

```java
package com.college.courseregistration.exception;

/**
 * Thrown when a requested course ID or code cannot be found.
 */
public class CourseNotFoundException extends RuntimeException {
    public CourseNotFoundException(String message) {
        super(message);
    }
}
```

## 8. `src/main/java/com/college/courseregistration/exception/DuplicateRegistrationException.java`

```java
package com.college.courseregistration.exception;

/**
 * Thrown when a student attempts to register for a course they are already enrolled in.
 */
public class DuplicateRegistrationException extends RuntimeException {
    public DuplicateRegistrationException(String message) {
        super(message);
    }
}
```

## 9. `src/main/java/com/college/courseregistration/exception/GlobalExceptionHandler.java`

```java
package com.college.courseregistration.exception;

import com.college.courseregistration.dto.ApiErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Centralized REST exception handler translating custom domain and validation exceptions
 * into consistent HTTP error responses.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(StudentNotFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleStudentNotFound(
            StudentNotFoundException ex, HttpServletRequest request) {
        return buildResponse(HttpStatus.NOT_FOUND, "Student Not Found", ex.getMessage(), request);
    }

    @ExceptionHandler(CourseNotFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleCourseNotFound(
            CourseNotFoundException ex, HttpServletRequest request) {
        return buildResponse(HttpStatus.NOT_FOUND, "Course Not Found", ex.getMessage(), request);
    }

    @ExceptionHandler(DuplicateRegistrationException.class)
    public ResponseEntity<ApiErrorResponse> handleDuplicateRegistration(
            DuplicateRegistrationException ex, HttpServletRequest request) {
        return buildResponse(HttpStatus.CONFLICT, "Duplicate Registration", ex.getMessage(), request);
    }

    @ExceptionHandler(CourseFullException.class)
    public ResponseEntity<ApiErrorResponse> handleCourseFull(
            CourseFullException ex, HttpServletRequest request) {
        return buildResponse(HttpStatus.CONFLICT, "Course Full", ex.getMessage(), request);
    }

    @ExceptionHandler(InvalidRegistrationException.class)
    public ResponseEntity<ApiErrorResponse> handleInvalidRegistration(
            InvalidRegistrationException ex, HttpServletRequest request) {
        return buildResponse(HttpStatus.BAD_REQUEST, "Invalid Request", ex.getMessage(), request);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> handleValidationErrors(
            MethodArgumentNotValidException ex, HttpServletRequest request) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.putIfAbsent(error.getField(), error.getDefaultMessage());
        }
        String summary = fieldErrors.isEmpty()
                ? "Validation failed for the submitted data."
                : fieldErrors.values().iterator().next();

        ApiErrorResponse body = new ApiErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Validation Error",
                summary,
                request.getRequestURI(),
                fieldErrors
        );
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiErrorResponse> handleUnreadableJson(
            HttpMessageNotReadableException ex, HttpServletRequest request) {
        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Malformed Request Body",
                "Invalid request format or field value. Please check your input types and date formats.",
                request
        );
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleDataIntegrity(
            DataIntegrityViolationException ex, HttpServletRequest request) {
        return buildResponse(
                HttpStatus.CONFLICT,
                "Data Conflict",
                "Operation violates a database uniqueness or referential integrity constraint.",
                request
        );
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleGenericException(
            Exception ex, HttpServletRequest request) {
        return buildResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Internal Server Error",
                ex.getMessage() != null ? ex.getMessage() : "An unexpected error occurred.",
                request
        );
    }

    private ResponseEntity<ApiErrorResponse> buildResponse(
            HttpStatus status, String error, String message, HttpServletRequest request) {
        ApiErrorResponse body = new ApiErrorResponse(status.value(), error, message, request.getRequestURI());
        return ResponseEntity.status(status).body(body);
    }
}
```

## 10. `src/main/java/com/college/courseregistration/exception/InvalidRegistrationException.java`

```java
package com.college.courseregistration.exception;

/**
 * Thrown when a registration, cancellation, or academic record operation violates business rules.
 */
public class InvalidRegistrationException extends RuntimeException {
    public InvalidRegistrationException(String message) {
        super(message);
    }
}
```

## 11. `src/main/java/com/college/courseregistration/exception/StudentNotFoundException.java`

```java
package com.college.courseregistration.exception;

/**
 * Thrown when a requested student ID or code cannot be found.
 */
public class StudentNotFoundException extends RuntimeException {
    public StudentNotFoundException(String message) {
        super(message);
    }
}
```

## 12. `src/main/java/com/college/courseregistration/repository/CourseRepository.java`

```java
package com.college.courseregistration.repository;

import com.college.courseregistration.model.Course;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {

    /**
     * Acquires a pessimistic write lock on the course row to prevent concurrent
     * over-enrollment or race conditions on available_seats.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM Course c WHERE c.id = :id")
    Optional<Course> findByIdForUpdate(@Param("id") Long id);

    Optional<Course> findByCourseCodeIgnoreCase(String courseCode);

    boolean existsByCourseCodeIgnoreCase(String courseCode);

    boolean existsByCourseCodeIgnoreCaseAndIdNot(String courseCode, Long id);

    List<Course> findAllByOrderByIdDesc();
}
```

## 13. `src/main/java/com/college/courseregistration/repository/EnrollmentRepository.java`

```java
package com.college.courseregistration.repository;

import com.college.courseregistration.model.Enrollment;
import com.college.courseregistration.model.EnrollmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    Optional<Enrollment> findByStudentIdAndCourseId(Long studentId, Long courseId);

    boolean existsByStudentIdAndCourseIdAndStatus(Long studentId, Long courseId, EnrollmentStatus status);

    long countByCourseIdAndStatus(Long courseId, EnrollmentStatus status);

    long countByStudentIdAndStatus(Long studentId, EnrollmentStatus status);

    long countByStatus(EnrollmentStatus status);

    List<Enrollment> findByCourseIdAndStatusOrderByEnrollmentDateAsc(Long courseId, EnrollmentStatus status);

    List<Enrollment> findByStudentIdOrderByEnrollmentDateDesc(Long studentId);

    List<Enrollment> findByStatusOrderByEnrollmentDateDesc(EnrollmentStatus status);

    List<Enrollment> findAllByOrderByEnrollmentDateDesc();

    List<Enrollment> findTop10ByOrderByEnrollmentDateDesc();

    void deleteByStudentId(Long studentId);
}
```

## 14. `src/main/java/com/college/courseregistration/repository/StudentRepository.java`

```java
package com.college.courseregistration.repository;

import com.college.courseregistration.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByStudentCodeIgnoreCase(String studentCode);

    Optional<Student> findByEmailIgnoreCase(String email);

    boolean existsByStudentCodeIgnoreCase(String studentCode);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByStudentCodeIgnoreCaseAndIdNot(String studentCode, Long id);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    List<Student> findAllByOrderByIdDesc();
}
```

## 15. `src/main/java/com/college/courseregistration/dto/ApiErrorResponse.java`

```java
package com.college.courseregistration.dto;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Standardized error payload returned by the centralized exception handler.
 */
public class ApiErrorResponse {

    private LocalDateTime timestamp;
    private int status;
    private String error;
    private String message;
    private String path;
    private Map<String, String> fieldErrors;

    public ApiErrorResponse() {
        this.timestamp = LocalDateTime.now();
    }

    public ApiErrorResponse(int status, String error, String message, String path) {
        this.timestamp = LocalDateTime.now();
        this.status = status;
        this.error = error;
        this.message = message;
        this.path = path;
    }

    public ApiErrorResponse(int status, String error, String message, String path, Map<String, String> fieldErrors) {
        this(status, error, message, path);
        this.fieldErrors = fieldErrors;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public int getStatus() {
        return status;
    }

    public void setStatus(int status) {
        this.status = status;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getPath() {
        return path;
    }

    public void setPath(String path) {
        this.path = path;
    }

    public Map<String, String> getFieldErrors() {
        return fieldErrors;
    }

    public void setFieldErrors(Map<String, String> fieldErrors) {
        this.fieldErrors = fieldErrors;
    }
}
```

## 16. `src/main/java/com/college/courseregistration/dto/CourseStudentsResponse.java`

```java
package com.college.courseregistration.dto;

import java.time.LocalDateTime;
import java.util.ArrayList;

/**
 * Response DTO for the Course-wise Student List report.
 */
public class CourseStudentsResponse {

    private Long courseId;
    private String courseCode;
    private String courseName;
    private String department;
    private String facultyName;
    private Integer semester;
    private Integer credits;
    private Integer maxSeats;
    private Integer availableSeats;
    private Integer enrolledCount;
    private Double enrollmentPercentage;
    private ArrayList<EnrolledStudentDto> students;

    public CourseStudentsResponse() {
        this.students = new ArrayList<>();
    }

    public static class EnrolledStudentDto {
        private Long enrollmentId;
        private Long studentId;
        private String studentCode;
        private String name;
        private String email;
        private String phone;
        private String department;
        private Integer semester;
        private LocalDateTime enrollmentDate;

        public EnrolledStudentDto() {
        }

        public EnrolledStudentDto(Long enrollmentId, Long studentId, String studentCode, String name,
                                  String email, String phone, String department, Integer semester,
                                  LocalDateTime enrollmentDate) {
            this.enrollmentId = enrollmentId;
            this.studentId = studentId;
            this.studentCode = studentCode;
            this.name = name;
            this.email = email;
            this.phone = phone;
            this.department = department;
            this.semester = semester;
            this.enrollmentDate = enrollmentDate;
        }

        public Long getEnrollmentId() {
            return enrollmentId;
        }

        public void setEnrollmentId(Long enrollmentId) {
            this.enrollmentId = enrollmentId;
        }

        public Long getStudentId() {
            return studentId;
        }

        public void setStudentId(Long studentId) {
            this.studentId = studentId;
        }

        public String getStudentCode() {
            return studentCode;
        }

        public void setStudentCode(String studentCode) {
            this.studentCode = studentCode;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public String getDepartment() {
            return department;
        }

        public void setDepartment(String department) {
            this.department = department;
        }

        public Integer getSemester() {
            return semester;
        }

        public void setSemester(Integer semester) {
            this.semester = semester;
        }

        public LocalDateTime getEnrollmentDate() {
            return enrollmentDate;
        }

        public void setEnrollmentDate(LocalDateTime enrollmentDate) {
            this.enrollmentDate = enrollmentDate;
        }
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getFacultyName() {
        return facultyName;
    }

    public void setFacultyName(String facultyName) {
        this.facultyName = facultyName;
    }

    public Integer getSemester() {
        return semester;
    }

    public void setSemester(Integer semester) {
        this.semester = semester;
    }

    public Integer getCredits() {
        return credits;
    }

    public void setCredits(Integer credits) {
        this.credits = credits;
    }

    public Integer getMaxSeats() {
        return maxSeats;
    }

    public void setMaxSeats(Integer maxSeats) {
        this.maxSeats = maxSeats;
    }

    public Integer getAvailableSeats() {
        return availableSeats;
    }

    public void setAvailableSeats(Integer availableSeats) {
        this.availableSeats = availableSeats;
    }

    public Integer getEnrolledCount() {
        return enrolledCount;
    }

    public void setEnrolledCount(Integer enrolledCount) {
        this.enrolledCount = enrolledCount;
    }

    public Double getEnrollmentPercentage() {
        return enrollmentPercentage;
    }

    public void setEnrollmentPercentage(Double enrollmentPercentage) {
        this.enrollmentPercentage = enrollmentPercentage;
    }

    public ArrayList<EnrolledStudentDto> getStudents() {
        return students;
    }

    public void setStudents(ArrayList<EnrolledStudentDto> students) {
        this.students = students;
    }
}
```

## 17. `src/main/java/com/college/courseregistration/dto/DashboardStatsResponse.java`

```java
package com.college.courseregistration.dto;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Aggregated analytics and statistics DTO for Dashboard and Reports views.
 */
public class DashboardStatsResponse {

    private long totalStudents;
    private long totalCourses;
    private long totalEnrollments;
    private long totalCancelledEnrollments;
    private long availableSeats;
    private long totalCapacity;
    private long fullCourses;
    private double overallOccupancyRate;

    private ArrayList<CourseCapacityDto> courseCapacityStats = new ArrayList<>();
    private ArrayList<CourseCapacityDto> popularCourses = new ArrayList<>();
    private ArrayList<CourseCapacityDto> availableCourses = new ArrayList<>();
    private ArrayList<CourseCapacityDto> fullCoursesList = new ArrayList<>();

    private Map<String, Long> departmentStudentCounts = new LinkedHashMap<>();
    private Map<String, Long> departmentCourseCounts = new LinkedHashMap<>();
    private Map<String, Long> departmentEnrollmentCounts = new LinkedHashMap<>();

    public static class CourseCapacityDto {
        private Long courseId;
        private String courseCode;
        private String courseName;
        private String department;
        private String facultyName;
        private Integer semester;
        private Integer credits;
        private Integer maxSeats;
        private Integer availableSeats;
        private Integer enrolledCount;
        private Double fillPercentage;

        public CourseCapacityDto() {
        }

        public CourseCapacityDto(Long courseId, String courseCode, String courseName, String department,
                                 String facultyName, Integer semester, Integer credits,
                                 Integer maxSeats, Integer availableSeats, Integer enrolledCount,
                                 Double fillPercentage) {
            this.courseId = courseId;
            this.courseCode = courseCode;
            this.courseName = courseName;
            this.department = department;
            this.facultyName = facultyName;
            this.semester = semester;
            this.credits = credits;
            this.maxSeats = maxSeats;
            this.availableSeats = availableSeats;
            this.enrolledCount = enrolledCount;
            this.fillPercentage = fillPercentage;
        }

        public Long getCourseId() {
            return courseId;
        }

        public void setCourseId(Long courseId) {
            this.courseId = courseId;
        }

        public String getCourseCode() {
            return courseCode;
        }

        public void setCourseCode(String courseCode) {
            this.courseCode = courseCode;
        }

        public String getCourseName() {
            return courseName;
        }

        public void setCourseName(String courseName) {
            this.courseName = courseName;
        }

        public String getDepartment() {
            return department;
        }

        public void setDepartment(String department) {
            this.department = department;
        }

        public String getFacultyName() {
            return facultyName;
        }

        public void setFacultyName(String facultyName) {
            this.facultyName = facultyName;
        }

        public Integer getSemester() {
            return semester;
        }

        public void setSemester(Integer semester) {
            this.semester = semester;
        }

        public Integer getCredits() {
            return credits;
        }

        public void setCredits(Integer credits) {
            this.credits = credits;
        }

        public Integer getMaxSeats() {
            return maxSeats;
        }

        public void setMaxSeats(Integer maxSeats) {
            this.maxSeats = maxSeats;
        }

        public Integer getAvailableSeats() {
            return availableSeats;
        }

        public void setAvailableSeats(Integer availableSeats) {
            this.availableSeats = availableSeats;
        }

        public Integer getEnrolledCount() {
            return enrolledCount;
        }

        public void setEnrolledCount(Integer enrolledCount) {
            this.enrolledCount = enrolledCount;
        }

        public Double getFillPercentage() {
            return fillPercentage;
        }

        public void setFillPercentage(Double fillPercentage) {
            this.fillPercentage = fillPercentage;
        }
    }

    public long getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(long totalStudents) {
        this.totalStudents = totalStudents;
    }

    public long getTotalCourses() {
        return totalCourses;
    }

    public void setTotalCourses(long totalCourses) {
        this.totalCourses = totalCourses;
    }

    public long getTotalEnrollments() {
        return totalEnrollments;
    }

    public void setTotalEnrollments(long totalEnrollments) {
        this.totalEnrollments = totalEnrollments;
    }

    public long getTotalCancelledEnrollments() {
        return totalCancelledEnrollments;
    }

    public void setTotalCancelledEnrollments(long totalCancelledEnrollments) {
        this.totalCancelledEnrollments = totalCancelledEnrollments;
    }

    public long getAvailableSeats() {
        return availableSeats;
    }

    public void setAvailableSeats(long availableSeats) {
        this.availableSeats = availableSeats;
    }

    public long getTotalCapacity() {
        return totalCapacity;
    }

    public void setTotalCapacity(long totalCapacity) {
        this.totalCapacity = totalCapacity;
    }

    public long getFullCourses() {
        return fullCourses;
    }

    public void setFullCourses(long fullCourses) {
        this.fullCourses = fullCourses;
    }

    public double getOverallOccupancyRate() {
        return overallOccupancyRate;
    }

    public void setOverallOccupancyRate(double overallOccupancyRate) {
        this.overallOccupancyRate = overallOccupancyRate;
    }

    public ArrayList<CourseCapacityDto> getCourseCapacityStats() {
        return courseCapacityStats;
    }

    public void setCourseCapacityStats(ArrayList<CourseCapacityDto> courseCapacityStats) {
        this.courseCapacityStats = courseCapacityStats;
    }

    public ArrayList<CourseCapacityDto> getPopularCourses() {
        return popularCourses;
    }

    public void setPopularCourses(ArrayList<CourseCapacityDto> popularCourses) {
        this.popularCourses = popularCourses;
    }

    public ArrayList<CourseCapacityDto> getAvailableCourses() {
        return availableCourses;
    }

    public void setAvailableCourses(ArrayList<CourseCapacityDto> availableCourses) {
        this.availableCourses = availableCourses;
    }

    public ArrayList<CourseCapacityDto> getFullCoursesList() {
        return fullCoursesList;
    }

    public void setFullCoursesList(ArrayList<CourseCapacityDto> fullCoursesList) {
        this.fullCoursesList = fullCoursesList;
    }

    public Map<String, Long> getDepartmentStudentCounts() {
        return departmentStudentCounts;
    }

    public void setDepartmentStudentCounts(Map<String, Long> departmentStudentCounts) {
        this.departmentStudentCounts = departmentStudentCounts;
    }

    public Map<String, Long> getDepartmentCourseCounts() {
        return departmentCourseCounts;
    }

    public void setDepartmentCourseCounts(Map<String, Long> departmentCourseCounts) {
        this.departmentCourseCounts = departmentCourseCounts;
    }

    public Map<String, Long> getDepartmentEnrollmentCounts() {
        return departmentEnrollmentCounts;
    }

    public void setDepartmentEnrollmentCounts(Map<String, Long> departmentEnrollmentCounts) {
        this.departmentEnrollmentCounts = departmentEnrollmentCounts;
    }
}
```

## 18. `src/main/java/com/college/courseregistration/dto/EnrollmentRequest.java`

```java
package com.college.courseregistration.dto;

import jakarta.validation.constraints.NotNull;

/**
 * Request payload for registering a student into a course.
 */
public class EnrollmentRequest {

    @NotNull(message = "Student ID is required")
    private Long studentId;

    @NotNull(message = "Course ID is required")
    private Long courseId;

    public EnrollmentRequest() {
    }

    public EnrollmentRequest(Long studentId, Long courseId) {
        this.studentId = studentId;
        this.courseId = courseId;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }
}
```

## 19. `src/main/java/com/college/courseregistration/dto/EnrollmentResponse.java`

```java
package com.college.courseregistration.dto;

import com.college.courseregistration.model.Enrollment;
import com.college.courseregistration.model.EnrollmentStatus;
import java.time.LocalDateTime;

/**
 * Detailed enrollment DTO combining student, course, and registration metadata.
 */
public class EnrollmentResponse {

    private Long id;
    private Long studentId;
    private String studentCode;
    private String studentName;
    private String studentEmail;
    private String studentDepartment;
    private Integer studentSemester;
    private Long courseId;
    private String courseCode;
    private String courseName;
    private String courseDepartment;
    private Integer courseSemester;
    private String facultyName;
    private Integer credits;
    private Integer courseMaxSeats;
    private Integer courseAvailableSeats;
    private LocalDateTime enrollmentDate;
    private EnrollmentStatus status;

    public EnrollmentResponse() {
    }

    public static EnrollmentResponse fromEntity(Enrollment enrollment) {
        EnrollmentResponse dto = new EnrollmentResponse();
        dto.setId(enrollment.getId());
        dto.setStudentId(enrollment.getStudent().getId());
        dto.setStudentCode(enrollment.getStudent().getStudentCode());
        dto.setStudentName(enrollment.getStudent().getName());
        dto.setStudentEmail(enrollment.getStudent().getEmail());
        dto.setStudentDepartment(enrollment.getStudent().getDepartment());
        dto.setStudentSemester(enrollment.getStudent().getSemester());
        dto.setCourseId(enrollment.getCourse().getId());
        dto.setCourseCode(enrollment.getCourse().getCourseCode());
        dto.setCourseName(enrollment.getCourse().getCourseName());
        dto.setCourseDepartment(enrollment.getCourse().getDepartment());
        dto.setCourseSemester(enrollment.getCourse().getSemester());
        dto.setFacultyName(enrollment.getCourse().getFacultyName());
        dto.setCredits(enrollment.getCourse().getCredits());
        dto.setCourseMaxSeats(enrollment.getCourse().getMaxSeats());
        dto.setCourseAvailableSeats(enrollment.getCourse().getAvailableSeats());
        dto.setEnrollmentDate(enrollment.getEnrollmentDate());
        dto.setStatus(enrollment.getStatus());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentCode() {
        return studentCode;
    }

    public void setStudentCode(String studentCode) {
        this.studentCode = studentCode;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getStudentEmail() {
        return studentEmail;
    }

    public void setStudentEmail(String studentEmail) {
        this.studentEmail = studentEmail;
    }

    public String getStudentDepartment() {
        return studentDepartment;
    }

    public void setStudentDepartment(String studentDepartment) {
        this.studentDepartment = studentDepartment;
    }

    public Integer getStudentSemester() {
        return studentSemester;
    }

    public void setStudentSemester(Integer studentSemester) {
        this.studentSemester = studentSemester;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public String getCourseDepartment() {
        return courseDepartment;
    }

    public void setCourseDepartment(String courseDepartment) {
        this.courseDepartment = courseDepartment;
    }

    public Integer getCourseSemester() {
        return courseSemester;
    }

    public void setCourseSemester(Integer courseSemester) {
        this.courseSemester = courseSemester;
    }

    public String getFacultyName() {
        return facultyName;
    }

    public void setFacultyName(String facultyName) {
        this.facultyName = facultyName;
    }

    public Integer getCredits() {
        return credits;
    }

    public void setCredits(Integer credits) {
        this.credits = credits;
    }

    public Integer getCourseMaxSeats() {
        return courseMaxSeats;
    }

    public void setCourseMaxSeats(Integer courseMaxSeats) {
        this.courseMaxSeats = courseMaxSeats;
    }

    public Integer getCourseAvailableSeats() {
        return courseAvailableSeats;
    }

    public void setCourseAvailableSeats(Integer courseAvailableSeats) {
        this.courseAvailableSeats = courseAvailableSeats;
    }

    public LocalDateTime getEnrollmentDate() {
        return enrollmentDate;
    }

    public void setEnrollmentDate(LocalDateTime enrollmentDate) {
        this.enrollmentDate = enrollmentDate;
    }

    public EnrollmentStatus getStatus() {
        return status;
    }

    public void setStatus(EnrollmentStatus status) {
        this.status = status;
    }
}
```

## 20. `src/main/java/com/college/courseregistration/dto/StudentProfileResponse.java`

```java
package com.college.courseregistration.dto;

import com.college.courseregistration.model.Student;
import java.util.ArrayList;

/**
 * Student profile payload including their enrollment history and active credit load.
 */
public class StudentProfileResponse {

    private Student student;
    private long activeEnrollmentsCount;
    private int totalEnrolledCredits;
    private ArrayList<EnrollmentResponse> enrollments;

    public StudentProfileResponse() {
        this.enrollments = new ArrayList<>();
    }

    public StudentProfileResponse(Student student, long activeEnrollmentsCount,
                                  int totalEnrolledCredits, ArrayList<EnrollmentResponse> enrollments) {
        this.student = student;
        this.activeEnrollmentsCount = activeEnrollmentsCount;
        this.totalEnrolledCredits = totalEnrolledCredits;
        this.enrollments = enrollments;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }

    public long getActiveEnrollmentsCount() {
        return activeEnrollmentsCount;
    }

    public void setActiveEnrollmentsCount(long activeEnrollmentsCount) {
        this.activeEnrollmentsCount = activeEnrollmentsCount;
    }

    public int getTotalEnrolledCredits() {
        return totalEnrolledCredits;
    }

    public void setTotalEnrolledCredits(int totalEnrolledCredits) {
        this.totalEnrolledCredits = totalEnrolledCredits;
    }

    public ArrayList<EnrollmentResponse> getEnrollments() {
        return enrollments;
    }

    public void setEnrollments(ArrayList<EnrollmentResponse> enrollments) {
        this.enrollments = enrollments;
    }
}
```

## 21. `src/main/java/com/college/courseregistration/service/CourseService.java`

```java
package com.college.courseregistration.service;

import com.college.courseregistration.exception.CourseNotFoundException;
import com.college.courseregistration.exception.InvalidRegistrationException;
import com.college.courseregistration.model.Course;
import com.college.courseregistration.model.Enrollment;
import com.college.courseregistration.model.EnrollmentStatus;
import com.college.courseregistration.repository.CourseRepository;
import com.college.courseregistration.repository.EnrollmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Service managing Course CRUD operations, seat capacity integrity, and filtering using ArrayList.
 */
@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    public CourseService(CourseRepository courseRepository, EnrollmentRepository enrollmentRepository) {
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    /**
     * Loads all courses from MySQL into an ArrayList and filters by search query, department, or semester.
     */
    public ArrayList<Course> getCourses(String search, String department, Integer semester) {
        ArrayList<Course> allCourses = new ArrayList<>(courseRepository.findAllByOrderByIdDesc());
        ArrayList<Course> filteredCourses = new ArrayList<>();

        String query = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        String deptFilter = department == null ? "" : department.trim();

        for (Course course : allCourses) {
            boolean matchesSearch = query.isEmpty()
                    || course.getCourseCode().toLowerCase(Locale.ROOT).contains(query)
                    || course.getCourseName().toLowerCase(Locale.ROOT).contains(query)
                    || course.getFacultyName().toLowerCase(Locale.ROOT).contains(query)
                    || course.getDepartment().toLowerCase(Locale.ROOT).contains(query);

            boolean matchesDept = deptFilter.isEmpty()
                    || deptFilter.equalsIgnoreCase("ALL")
                    || course.getDepartment().equalsIgnoreCase(deptFilter);

            boolean matchesSemester = semester == null
                    || course.getSemester().equals(semester);

            if (matchesSearch && matchesDept && matchesSemester) {
                filteredCourses.add(course);
            }
        }
        return filteredCourses;
    }

    public Course getCourseById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new CourseNotFoundException("Course not found with ID: " + id));
    }

    @Transactional
    public Course createCourse(Course course) {
        normalizeCourseFields(course);
        if (courseRepository.existsByCourseCodeIgnoreCase(course.getCourseCode())) {
            throw new InvalidRegistrationException(
                    "A course with code '" + course.getCourseCode() + "' already exists."
            );
        }
        course.setAvailableSeats(course.getMaxSeats());
        return courseRepository.save(course);
    }

    @Transactional
    public Course updateCourse(Long id, Course updated) {
        Course existing = courseRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new CourseNotFoundException("Course not found with ID: " + id));

        normalizeCourseFields(updated);
        if (courseRepository.existsByCourseCodeIgnoreCaseAndIdNot(updated.getCourseCode(), id)) {
            throw new InvalidRegistrationException(
                    "Another course already uses code '" + updated.getCourseCode() + "'."
            );
        }

        long activeEnrolled = enrollmentRepository.countByCourseIdAndStatus(id, EnrollmentStatus.ENROLLED);
        if (updated.getMaxSeats() < activeEnrolled) {
            throw new InvalidRegistrationException(
                    "Maximum seats (" + updated.getMaxSeats() + ") cannot be less than currently enrolled students ("
                            + activeEnrolled + ")."
            );
        }

        existing.setCourseCode(updated.getCourseCode());
        existing.setCourseName(updated.getCourseName());
        existing.setDepartment(updated.getDepartment());
        existing.setFacultyName(updated.getFacultyName());
        existing.setDescription(updated.getDescription());
        existing.setMaxSeats(updated.getMaxSeats());
        existing.setAvailableSeats(updated.getMaxSeats() - (int) activeEnrolled);
        existing.setSemester(updated.getSemester());
        existing.setCredits(updated.getCredits());

        return courseRepository.save(existing);
    }

    /**
     * Deletes a course only when it has zero active enrollments.
     */
    @Transactional
    public void deleteCourse(Long id) {
        Course course = courseRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new CourseNotFoundException("Course not found with ID: " + id));

        long activeEnrolled = enrollmentRepository.countByCourseIdAndStatus(id, EnrollmentStatus.ENROLLED);
        if (activeEnrolled > 0) {
            throw new InvalidRegistrationException(
                    "Cannot delete course '" + course.getCourseCode() + "' because it has "
                            + activeEnrolled + " active enrollment(s). Cancel them before deleting."
            );
        }

        List<Enrollment> cancelledHistory = enrollmentRepository.findByCourseIdAndStatusOrderByEnrollmentDateAsc(
                id, EnrollmentStatus.CANCELLED
        );
        if (!cancelledHistory.isEmpty()) {
            enrollmentRepository.deleteAll(cancelledHistory);
        }
        courseRepository.delete(course);
    }

    private void normalizeCourseFields(Course course) {
        course.setCourseCode(course.getCourseCode().trim().toUpperCase(Locale.ROOT));
        course.setCourseName(course.getCourseName().trim());
        course.setDepartment(course.getDepartment().trim());
        course.setFacultyName(course.getFacultyName().trim());
        if (course.getDescription() != null) {
            course.setDescription(course.getDescription().trim());
        }
    }
}
```

## 22. `src/main/java/com/college/courseregistration/service/DashboardService.java`

```java
package com.college.courseregistration.service;

import com.college.courseregistration.dto.DashboardStatsResponse;
import com.college.courseregistration.dto.DashboardStatsResponse.CourseCapacityDto;
import com.college.courseregistration.dto.EnrollmentResponse;
import com.college.courseregistration.model.Course;
import com.college.courseregistration.model.Enrollment;
import com.college.courseregistration.model.EnrollmentStatus;
import com.college.courseregistration.model.Student;
import com.college.courseregistration.repository.CourseRepository;
import com.college.courseregistration.repository.EnrollmentRepository;
import com.college.courseregistration.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Service calculating dynamic dashboard KPIs and analytics from MySQL using ArrayList and HashMap.
 */
@Service
public class DashboardService {

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final EnrollmentService enrollmentService;

    public DashboardService(StudentRepository studentRepository,
                            CourseRepository courseRepository,
                            EnrollmentRepository enrollmentRepository,
                            EnrollmentService enrollmentService) {
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.enrollmentService = enrollmentService;
    }

    public DashboardStatsResponse getDashboardStats() {
        ArrayList<Student> students = new ArrayList<>(studentRepository.findAll());
        ArrayList<Course> courses = new ArrayList<>(courseRepository.findAll());
        ArrayList<Enrollment> activeEnrollments = new ArrayList<>(
                enrollmentRepository.findByStatusOrderByEnrollmentDateDesc(EnrollmentStatus.ENROLLED)
        );
        long cancelledCount = enrollmentRepository.countByStatus(EnrollmentStatus.CANCELLED);

        // Organize course-wise enrolled students using HashMap<String, ArrayList<Student>>
        HashMap<String, ArrayList<Student>> courseStudentMap = enrollmentService.buildCourseWiseStudentMap();

        DashboardStatsResponse stats = new DashboardStatsResponse();
        stats.setTotalStudents(students.size());
        stats.setTotalCourses(courses.size());
        stats.setTotalEnrollments(activeEnrollments.size());
        stats.setTotalCancelledEnrollments(cancelledCount);

        long totalAvailableSeats = 0;
        long totalCapacity = 0;
        long fullCoursesCount = 0;

        ArrayList<CourseCapacityDto> capacityStats = new ArrayList<>();
        ArrayList<CourseCapacityDto> availableCoursesList = new ArrayList<>();
        ArrayList<CourseCapacityDto> fullCoursesList = new ArrayList<>();

        Map<String, Long> deptStudentCounts = new LinkedHashMap<>();
        Map<String, Long> deptCourseCounts = new LinkedHashMap<>();
        Map<String, Long> deptEnrollmentCounts = new LinkedHashMap<>();

        for (Student student : students) {
            deptStudentCounts.merge(student.getDepartment(), 1L, Long::sum);
        }

        for (Course course : courses) {
            deptCourseCounts.merge(course.getDepartment(), 1L, Long::sum);

            int enrolledCount = courseStudentMap.getOrDefault(course.getCourseCode(), new ArrayList<>()).size();
            int availSeats = course.getAvailableSeats() != null ? course.getAvailableSeats() : 0;
            int maxSeats = course.getMaxSeats() != null ? course.getMaxSeats() : 0;

            totalAvailableSeats += availSeats;
            totalCapacity += maxSeats;

            if (availSeats <= 0) {
                fullCoursesCount++;
            }

            double fillPercentage = maxSeats > 0
                    ? Math.round((enrolledCount * 1000.0) / maxSeats) / 10.0
                    : 0.0;

            CourseCapacityDto dto = new CourseCapacityDto(
                    course.getId(),
                    course.getCourseCode(),
                    course.getCourseName(),
                    course.getDepartment(),
                    course.getFacultyName(),
                    course.getSemester(),
                    course.getCredits(),
                    maxSeats,
                    availSeats,
                    enrolledCount,
                    fillPercentage
            );

            capacityStats.add(dto);
            if (availSeats > 0) {
                availableCoursesList.add(dto);
            } else {
                fullCoursesList.add(dto);
            }
        }

        for (Enrollment enrollment : activeEnrollments) {
            String dept = enrollment.getCourse().getDepartment();
            deptEnrollmentCounts.merge(dept, 1L, Long::sum);
        }

        // Sort course capacity stats by fill percentage descending for visual clarity
        capacityStats.sort(Comparator.comparingDouble(CourseCapacityDto::getFillPercentage).reversed());

        ArrayList<CourseCapacityDto> popularCourses = new ArrayList<>(capacityStats);
        popularCourses.sort(
                Comparator.comparingInt(CourseCapacityDto::getEnrolledCount)
                        .thenComparingDouble(CourseCapacityDto::getFillPercentage)
                        .reversed()
        );
        if (popularCourses.size() > 6) {
            popularCourses = new ArrayList<>(popularCourses.subList(0, 6));
        }

        double occupancyRate = totalCapacity > 0
                ? Math.round(((totalCapacity - totalAvailableSeats) * 1000.0) / totalCapacity) / 10.0
                : 0.0;

        stats.setAvailableSeats(totalAvailableSeats);
        stats.setTotalCapacity(totalCapacity);
        stats.setFullCourses(fullCoursesCount);
        stats.setOverallOccupancyRate(occupancyRate);
        stats.setCourseCapacityStats(capacityStats);
        stats.setPopularCourses(popularCourses);
        stats.setAvailableCourses(availableCoursesList);
        stats.setFullCoursesList(fullCoursesList);
        stats.setDepartmentStudentCounts(deptStudentCounts);
        stats.setDepartmentCourseCounts(deptCourseCounts);
        stats.setDepartmentEnrollmentCounts(deptEnrollmentCounts);

        return stats;
    }

    public ArrayList<EnrollmentResponse> getRecentEnrollments() {
        ArrayList<Enrollment> recent = new ArrayList<>(enrollmentRepository.findTop10ByOrderByEnrollmentDateDesc());
        ArrayList<EnrollmentResponse> responses = new ArrayList<>();
        for (Enrollment enrollment : recent) {
            responses.add(EnrollmentResponse.fromEntity(enrollment));
        }
        return responses;
    }
}
```

## 23. `src/main/java/com/college/courseregistration/service/EnrollmentService.java`

```java
package com.college.courseregistration.service;

import com.college.courseregistration.dto.CourseStudentsResponse;
import com.college.courseregistration.dto.EnrollmentResponse;
import com.college.courseregistration.exception.CourseNotFoundException;
import com.college.courseregistration.exception.InvalidRegistrationException;
import com.college.courseregistration.model.Course;
import com.college.courseregistration.model.Enrollment;
import com.college.courseregistration.model.EnrollmentStatus;
import com.college.courseregistration.model.Student;
import com.college.courseregistration.repository.CourseRepository;
import com.college.courseregistration.repository.EnrollmentRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.Locale;

/**
 * Service managing enrollment queries and course-wise student groupings.
 * Uses ArrayList and HashMap<String, ArrayList<Student>> for organizing enrollment data retrieved from MySQL.
 */
@Service
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;

    public EnrollmentService(EnrollmentRepository enrollmentRepository, CourseRepository courseRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.courseRepository = courseRepository;
    }

    /**
     * Loads all enrollments into an ArrayList and applies optional search and filter criteria.
     */
    public ArrayList<EnrollmentResponse> getEnrollments(String search, Long courseId,
                                                        String department, Integer semester, String status) {
        ArrayList<Enrollment> allEnrollments = new ArrayList<>(enrollmentRepository.findAllByOrderByEnrollmentDateDesc());
        ArrayList<EnrollmentResponse> results = new ArrayList<>();

        String query = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        String deptFilter = department == null ? "" : department.trim();
        String statusFilter = status == null ? "" : status.trim().toUpperCase(Locale.ROOT);

        for (Enrollment enrollment : allEnrollments) {
            Student student = enrollment.getStudent();
            Course course = enrollment.getCourse();

            boolean matchesSearch = query.isEmpty()
                    || student.getName().toLowerCase(Locale.ROOT).contains(query)
                    || student.getStudentCode().toLowerCase(Locale.ROOT).contains(query)
                    || course.getCourseName().toLowerCase(Locale.ROOT).contains(query)
                    || course.getCourseCode().toLowerCase(Locale.ROOT).contains(query);

            boolean matchesCourse = courseId == null || course.getId().equals(courseId);

            boolean matchesDept = deptFilter.isEmpty()
                    || deptFilter.equalsIgnoreCase("ALL")
                    || course.getDepartment().equalsIgnoreCase(deptFilter)
                    || student.getDepartment().equalsIgnoreCase(deptFilter);

            boolean matchesSemester = semester == null
                    || course.getSemester().equals(semester);

            boolean matchesStatus = statusFilter.isEmpty()
                    || statusFilter.equals("ALL")
                    || enrollment.getStatus().name().equalsIgnoreCase(statusFilter);

            if (matchesSearch && matchesCourse && matchesDept && matchesSemester && matchesStatus) {
                results.add(EnrollmentResponse.fromEntity(enrollment));
            }
        }
        return results;
    }

    public EnrollmentResponse getEnrollmentById(Long id) {
        Enrollment enrollment = enrollmentRepository.findById(id)
                .orElseThrow(() -> new InvalidRegistrationException("Enrollment record not found with ID: " + id));
        return EnrollmentResponse.fromEntity(enrollment);
    }

    /**
     * Organizes active MySQL enrollment records into a HashMap mapping course codes
     * to ArrayLists of enrolled Student objects.
     */
    public HashMap<String, ArrayList<Student>> buildCourseWiseStudentMap() {
        HashMap<String, ArrayList<Student>> courseStudentMap = new HashMap<>();

        ArrayList<Course> allCourses = new ArrayList<>(courseRepository.findAll());
        for (Course course : allCourses) {
            courseStudentMap.put(course.getCourseCode(), new ArrayList<>());
        }

        ArrayList<Enrollment> activeEnrollments = new ArrayList<>(
                enrollmentRepository.findByStatusOrderByEnrollmentDateDesc(EnrollmentStatus.ENROLLED)
        );

        for (Enrollment enrollment : activeEnrollments) {
            String courseCode = enrollment.getCourse().getCourseCode();
            courseStudentMap
                    .computeIfAbsent(courseCode, key -> new ArrayList<>())
                    .add(enrollment.getStudent());
        }
        return courseStudentMap;
    }

    /**
     * Builds the Course-wise Student List report using ArrayList and HashMap data structures.
     */
    public CourseStudentsResponse getCourseStudents(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new CourseNotFoundException("Course not found with ID: " + courseId));

        HashMap<String, ArrayList<Student>> courseStudentMap = buildCourseWiseStudentMap();
        ArrayList<Student> mappedStudents = courseStudentMap.getOrDefault(course.getCourseCode(), new ArrayList<>());

        ArrayList<Enrollment> activeEnrollments = new ArrayList<>(
                enrollmentRepository.findByCourseIdAndStatusOrderByEnrollmentDateAsc(courseId, EnrollmentStatus.ENROLLED)
        );

        ArrayList<CourseStudentsResponse.EnrolledStudentDto> studentDtos = new ArrayList<>();
        for (Enrollment enrollment : activeEnrollments) {
            Student s = enrollment.getStudent();
            studentDtos.add(new CourseStudentsResponse.EnrolledStudentDto(
                    enrollment.getId(),
                    s.getId(),
                    s.getStudentCode(),
                    s.getName(),
                    s.getEmail(),
                    s.getPhone(),
                    s.getDepartment(),
                    s.getSemester(),
                    enrollment.getEnrollmentDate()
            ));
        }

        int enrolledCount = mappedStudents.size();
        double percentage = course.getMaxSeats() > 0
                ? Math.round((enrolledCount * 1000.0) / course.getMaxSeats()) / 10.0
                : 0.0;

        CourseStudentsResponse response = new CourseStudentsResponse();
        response.setCourseId(course.getId());
        response.setCourseCode(course.getCourseCode());
        response.setCourseName(course.getCourseName());
        response.setDepartment(course.getDepartment());
        response.setFacultyName(course.getFacultyName());
        response.setSemester(course.getSemester());
        response.setCredits(course.getCredits());
        response.setMaxSeats(course.getMaxSeats());
        response.setAvailableSeats(course.getAvailableSeats());
        response.setEnrolledCount(enrolledCount);
        response.setEnrollmentPercentage(percentage);
        response.setStudents(studentDtos);

        return response;
    }
}
```

## 24. `src/main/java/com/college/courseregistration/service/RegistrationService.java`

```java
package com.college.courseregistration.service;

import com.college.courseregistration.dto.EnrollmentResponse;
import com.college.courseregistration.exception.CourseFullException;
import com.college.courseregistration.exception.CourseNotFoundException;
import com.college.courseregistration.exception.DuplicateRegistrationException;
import com.college.courseregistration.exception.InvalidRegistrationException;
import com.college.courseregistration.exception.StudentNotFoundException;
import com.college.courseregistration.model.Course;
import com.college.courseregistration.model.Enrollment;
import com.college.courseregistration.model.EnrollmentStatus;
import com.college.courseregistration.model.Student;
import com.college.courseregistration.repository.CourseRepository;
import com.college.courseregistration.repository.EnrollmentRepository;
import com.college.courseregistration.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Transactional service executing course registration and enrollment cancellation
 * with pessimistic row-level locking to guarantee seat integrity under concurrency.
 */
@Service
public class RegistrationService {

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    public RegistrationService(StudentRepository studentRepository,
                               CourseRepository courseRepository,
                               EnrollmentRepository enrollmentRepository) {
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    /**
     * Registers a student into a course atomically.
     * Uses pessimistic write lock on the Course row and DB unique constraint (student_id, course_id)
     * to prevent duplicate registrations and negative seats even under concurrent requests.
     */
    @Transactional
    public EnrollmentResponse registerStudent(Long studentId, Long courseId) {
        if (studentId == null || studentId <= 0) {
            throw new InvalidRegistrationException("Invalid student ID provided.");
        }
        if (courseId == null || courseId <= 0) {
            throw new InvalidRegistrationException("Invalid course ID provided.");
        }

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new StudentNotFoundException(
                        "Registration failed: Student not found with ID " + studentId
                ));

        // Lock the course row for update so simultaneous requests cannot oversell seats
        Course course = courseRepository.findByIdForUpdate(courseId)
                .orElseThrow(() -> new CourseNotFoundException(
                        "Registration failed: Course not found with ID " + courseId
                ));

        Optional<Enrollment> existingOpt = enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId);
        if (existingOpt.isPresent() && existingOpt.get().getStatus() == EnrollmentStatus.ENROLLED) {
            throw new DuplicateRegistrationException(
                    student.getName() + " (" + student.getStudentCode() + ") is already registered for "
                            + course.getCourseCode() + " - " + course.getCourseName() + "."
            );
        }

        if (course.getAvailableSeats() == null || course.getAvailableSeats() <= 0) {
            throw new CourseFullException(
                    "Course " + course.getCourseCode() + " (" + course.getCourseName()
                            + ") is currently full. No seats are available."
            );
        }

        int updatedSeats = course.getAvailableSeats() - 1;
        if (updatedSeats < 0) {
            throw new CourseFullException("Available seats cannot become negative for course " + course.getCourseCode());
        }
        course.setAvailableSeats(updatedSeats);
        courseRepository.save(course);

        Enrollment enrollment;
        if (existingOpt.isPresent()) {
            // Re-activate previously cancelled enrollment to preserve the unique (student_id, course_id) constraint
            enrollment = existingOpt.get();
            enrollment.setStatus(EnrollmentStatus.ENROLLED);
            enrollment.setEnrollmentDate(LocalDateTime.now());
        } else {
            enrollment = new Enrollment(student, course, LocalDateTime.now(), EnrollmentStatus.ENROLLED);
        }

        Enrollment saved = enrollmentRepository.save(enrollment);
        return EnrollmentResponse.fromEntity(saved);
    }

    /**
     * Cancels an active enrollment and restores one available seat to the course atomically.
     */
    @Transactional
    public EnrollmentResponse cancelEnrollment(Long enrollmentId) {
        if (enrollmentId == null || enrollmentId <= 0) {
            throw new InvalidRegistrationException("Invalid enrollment ID provided.");
        }

        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new InvalidRegistrationException(
                        "Enrollment record not found with ID: " + enrollmentId
                ));

        if (enrollment.getStatus() == EnrollmentStatus.CANCELLED) {
            throw new InvalidRegistrationException(
                    "Enrollment #" + enrollmentId + " is already cancelled."
            );
        }

        Course lockedCourse = courseRepository.findByIdForUpdate(enrollment.getCourse().getId())
                .orElseThrow(() -> new CourseNotFoundException(
                        "Associated course not found with ID: " + enrollment.getCourse().getId()
                ));

        enrollment.setStatus(EnrollmentStatus.CANCELLED);
        int restoredSeats = Math.min(lockedCourse.getMaxSeats(), lockedCourse.getAvailableSeats() + 1);
        lockedCourse.setAvailableSeats(restoredSeats);

        courseRepository.save(lockedCourse);
        Enrollment saved = enrollmentRepository.save(enrollment);
        return EnrollmentResponse.fromEntity(saved);
    }
}
```

## 25. `src/main/java/com/college/courseregistration/service/StudentService.java`

```java
package com.college.courseregistration.service;

import com.college.courseregistration.dto.EnrollmentResponse;
import com.college.courseregistration.dto.StudentProfileResponse;
import com.college.courseregistration.exception.InvalidRegistrationException;
import com.college.courseregistration.exception.StudentNotFoundException;
import com.college.courseregistration.model.Course;
import com.college.courseregistration.model.Enrollment;
import com.college.courseregistration.model.EnrollmentStatus;
import com.college.courseregistration.model.Student;
import com.college.courseregistration.repository.CourseRepository;
import com.college.courseregistration.repository.EnrollmentRepository;
import com.college.courseregistration.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Service managing Student CRUD operations, profile aggregation, and search using ArrayList collections.
 */
@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;

    public StudentService(StudentRepository studentRepository,
                          EnrollmentRepository enrollmentRepository,
                          CourseRepository courseRepository) {
        this.studentRepository = studentRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.courseRepository = courseRepository;
    }

    /**
     * Retrieves all students from MySQL into an ArrayList and applies optional search/department/semester filters.
     */
    public ArrayList<Student> getStudents(String search, String department, Integer semester) {
        ArrayList<Student> allStudents = new ArrayList<>(studentRepository.findAllByOrderByIdDesc());
        ArrayList<Student> filteredStudents = new ArrayList<>();

        String query = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        String deptFilter = department == null ? "" : department.trim();

        for (Student student : allStudents) {
            boolean matchesSearch = query.isEmpty()
                    || student.getStudentCode().toLowerCase(Locale.ROOT).contains(query)
                    || student.getName().toLowerCase(Locale.ROOT).contains(query)
                    || student.getEmail().toLowerCase(Locale.ROOT).contains(query)
                    || student.getDepartment().toLowerCase(Locale.ROOT).contains(query);

            boolean matchesDept = deptFilter.isEmpty()
                    || deptFilter.equalsIgnoreCase("ALL")
                    || student.getDepartment().equalsIgnoreCase(deptFilter);

            boolean matchesSemester = semester == null
                    || student.getSemester().equals(semester);

            if (matchesSearch && matchesDept && matchesSemester) {
                filteredStudents.add(student);
            }
        }
        return filteredStudents;
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException("Student not found with ID: " + id));
    }

    public StudentProfileResponse getStudentProfile(Long id) {
        Student student = getStudentById(id);
        List<Enrollment> rawEnrollments = enrollmentRepository.findByStudentIdOrderByEnrollmentDateDesc(id);
        ArrayList<EnrollmentResponse> enrollmentDtos = new ArrayList<>();
        long activeCount = 0;
        int totalCredits = 0;

        for (Enrollment enrollment : rawEnrollments) {
            enrollmentDtos.add(EnrollmentResponse.fromEntity(enrollment));
            if (enrollment.getStatus() == EnrollmentStatus.ENROLLED) {
                activeCount++;
                totalCredits += enrollment.getCourse().getCredits();
            }
        }
        return new StudentProfileResponse(student, activeCount, totalCredits, enrollmentDtos);
    }

    @Transactional
    public Student createStudent(Student student) {
        normalizeStudentFields(student);
        validateUniquenessForCreate(student);
        return studentRepository.save(student);
    }

    @Transactional
    public Student updateStudent(Long id, Student updated) {
        Student existing = getStudentById(id);
        normalizeStudentFields(updated);
        validateUniquenessForUpdate(id, updated);

        existing.setStudentCode(updated.getStudentCode());
        existing.setName(updated.getName());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setDepartment(updated.getDepartment());
        existing.setSemester(updated.getSemester());
        existing.setGender(updated.getGender());
        existing.setDateOfBirth(updated.getDateOfBirth());

        return studentRepository.save(existing);
    }

    /**
     * Deletes a student and restores seats for any active course enrollments inside a single transaction.
     */
    @Transactional
    public void deleteStudent(Long id) {
        Student student = getStudentById(id);
        ArrayList<Enrollment> studentEnrollments = new ArrayList<>(
                enrollmentRepository.findByStudentIdOrderByEnrollmentDateDesc(id)
        );

        for (Enrollment enrollment : studentEnrollments) {
            if (enrollment.getStatus() == EnrollmentStatus.ENROLLED) {
                Course lockedCourse = courseRepository.findByIdForUpdate(enrollment.getCourse().getId())
                        .orElse(enrollment.getCourse());
                int restoredSeats = Math.min(lockedCourse.getMaxSeats(), lockedCourse.getAvailableSeats() + 1);
                lockedCourse.setAvailableSeats(restoredSeats);
                courseRepository.save(lockedCourse);
            }
        }

        if (!studentEnrollments.isEmpty()) {
            enrollmentRepository.deleteByStudentId(id);
        }
        studentRepository.delete(student);
    }

    private void normalizeStudentFields(Student student) {
        student.setStudentCode(student.getStudentCode().trim().toUpperCase(Locale.ROOT));
        student.setName(student.getName().trim());
        student.setEmail(student.getEmail().trim().toLowerCase(Locale.ROOT));
        student.setPhone(student.getPhone().trim());
        student.setDepartment(student.getDepartment().trim());
        student.setGender(student.getGender().trim());
    }

    private void validateUniquenessForCreate(Student student) {
        if (studentRepository.existsByStudentCodeIgnoreCase(student.getStudentCode())) {
            throw new InvalidRegistrationException(
                    "A student with Student ID '" + student.getStudentCode() + "' already exists."
            );
        }
        if (studentRepository.existsByEmailIgnoreCase(student.getEmail())) {
            throw new InvalidRegistrationException(
                    "A student with email '" + student.getEmail() + "' already exists."
            );
        }
    }

    private void validateUniquenessForUpdate(Long id, Student student) {
        if (studentRepository.existsByStudentCodeIgnoreCaseAndIdNot(student.getStudentCode(), id)) {
            throw new InvalidRegistrationException(
                    "Another student already uses Student ID '" + student.getStudentCode() + "'."
            );
        }
        if (studentRepository.existsByEmailIgnoreCaseAndIdNot(student.getEmail(), id)) {
            throw new InvalidRegistrationException(
                    "Another student already uses email '" + student.getEmail() + "'."
            );
        }
    }
}
```

## 26. `src/main/java/com/college/courseregistration/controller/CourseController.java`

```java
package com.college.courseregistration.controller;

import com.college.courseregistration.model.Course;
import com.college.courseregistration.service.CourseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.Map;

/**
 * REST API endpoints for Course Management.
 */
@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @GetMapping
    public ResponseEntity<ArrayList<Course>> getAllCourses(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer semester) {
        return ResponseEntity.ok(courseService.getCourses(search, department, semester));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Course> getCourseById(@PathVariable Long id) {
        return ResponseEntity.ok(courseService.getCourseById(id));
    }

    @PostMapping
    public ResponseEntity<Course> createCourse(@Valid @RequestBody Course course) {
        Course created = courseService.createCourse(course);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Course> updateCourse(@PathVariable Long id, @Valid @RequestBody Course course) {
        return ResponseEntity.ok(courseService.updateCourse(id, course));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteCourse(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return ResponseEntity.ok(Map.of("message", "Course deleted successfully."));
    }
}
```

## 27. `src/main/java/com/college/courseregistration/controller/DashboardController.java`

```java
package com.college.courseregistration.controller;

import com.college.courseregistration.dto.DashboardStatsResponse;
import com.college.courseregistration.dto.EnrollmentResponse;
import com.college.courseregistration.service.DashboardService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * REST API endpoints for Dashboard Analytics, Reports, and System Configuration Info.
 */
@RestController
@RequestMapping("/api")
public class DashboardController {

    private final DashboardService dashboardService;

    @Value("${app.institution.name:Vertex Institute of Technology}")
    private String institutionName;

    @Value("${app.academic.year:2026-2027}")
    private String academicYear;

    @Value("${app.academic.term:Fall Semester}")
    private String academicTerm;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardStatsResponse> getDashboardStats() {
        return ResponseEntity.ok(dashboardService.getDashboardStats());
    }

    @GetMapping("/dashboard/recent-enrollments")
    public ResponseEntity<ArrayList<EnrollmentResponse>> getRecentEnrollments() {
        return ResponseEntity.ok(dashboardService.getRecentEnrollments());
    }

    @GetMapping("/system/info")
    public ResponseEntity<Map<String, Object>> getSystemInfo() {
        DashboardStatsResponse stats = dashboardService.getDashboardStats();
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("institutionName", institutionName);
        info.put("academicYear", academicYear);
        info.put("academicTerm", academicTerm);
        info.put("databaseEngine", "MySQL");
        info.put("databaseStatus", "Connected");
        info.put("serverTime", LocalDateTime.now());
        info.put("totalStudents", stats.getTotalStudents());
        info.put("totalCourses", stats.getTotalCourses());
        info.put("activeEnrollments", stats.getTotalEnrollments());
        return ResponseEntity.ok(info);
    }
}
```

## 28. `src/main/java/com/college/courseregistration/controller/EnrollmentController.java`

```java
package com.college.courseregistration.controller;

import com.college.courseregistration.dto.CourseStudentsResponse;
import com.college.courseregistration.dto.EnrollmentRequest;
import com.college.courseregistration.dto.EnrollmentResponse;
import com.college.courseregistration.model.Student;
import com.college.courseregistration.service.EnrollmentService;
import com.college.courseregistration.service.RegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;

/**
 * REST API endpoints for Course Registration, Enrollment Management, and Course-wise Student Lists.
 */
@RestController
@RequestMapping("/api")
public class EnrollmentController {

    private final RegistrationService registrationService;
    private final EnrollmentService enrollmentService;

    public EnrollmentController(RegistrationService registrationService,
                                EnrollmentService enrollmentService) {
        this.registrationService = registrationService;
        this.enrollmentService = enrollmentService;
    }

    @GetMapping("/enrollments")
    public ResponseEntity<ArrayList<EnrollmentResponse>> getEnrollments(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer semester,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(enrollmentService.getEnrollments(search, courseId, department, semester, status));
    }

    @GetMapping("/enrollments/{id}")
    public ResponseEntity<EnrollmentResponse> getEnrollmentById(@PathVariable Long id) {
        return ResponseEntity.ok(enrollmentService.getEnrollmentById(id));
    }

    @PostMapping("/enrollments")
    public ResponseEntity<EnrollmentResponse> registerStudent(@Valid @RequestBody EnrollmentRequest request) {
        EnrollmentResponse response = registrationService.registerStudent(request.getStudentId(), request.getCourseId());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/enrollments/{id}")
    public ResponseEntity<EnrollmentResponse> cancelEnrollment(@PathVariable Long id) {
        return ResponseEntity.ok(registrationService.cancelEnrollment(id));
    }

    @GetMapping("/courses/{id}/students")
    public ResponseEntity<CourseStudentsResponse> getCourseStudents(@PathVariable Long id) {
        return ResponseEntity.ok(enrollmentService.getCourseStudents(id));
    }

    @GetMapping("/enrollments/course-map")
    public ResponseEntity<HashMap<String, ArrayList<Student>>> getCourseWiseStudentMap() {
        return ResponseEntity.ok(enrollmentService.buildCourseWiseStudentMap());
    }
}
```

## 29. `src/main/java/com/college/courseregistration/controller/StudentController.java`

```java
package com.college.courseregistration.controller;

import com.college.courseregistration.dto.StudentProfileResponse;
import com.college.courseregistration.model.Student;
import com.college.courseregistration.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.Map;

/**
 * REST API endpoints for Student Management.
 */
@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    public ResponseEntity<ArrayList<Student>> getAllStudents(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer semester) {
        return ResponseEntity.ok(studentService.getStudents(search, department, semester));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(@PathVariable Long id) {
        return ResponseEntity.ok(studentService.getStudentById(id));
    }

    @GetMapping("/{id}/profile")
    public ResponseEntity<StudentProfileResponse> getStudentProfile(@PathVariable Long id) {
        return ResponseEntity.ok(studentService.getStudentProfile(id));
    }

    @PostMapping
    public ResponseEntity<Student> createStudent(@Valid @RequestBody Student student) {
        Student created = studentService.createStudent(student);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(@PathVariable Long id, @Valid @RequestBody Student student) {
        return ResponseEntity.ok(studentService.updateStudent(id, student));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return ResponseEntity.ok(Map.of("message", "Student deleted successfully."));
    }
}
```

## 30. `src/main/java/com/college/courseregistration/config/DataSeeder.java`

```java
package com.college.courseregistration.config;

import com.college.courseregistration.model.Course;
import com.college.courseregistration.model.Student;
import com.college.courseregistration.repository.CourseRepository;
import com.college.courseregistration.repository.StudentRepository;
import com.college.courseregistration.service.RegistrationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.ArrayList;

/**
 * Seeds realistic sample students, courses, and enrollments on initial startup
 * when the MySQL database tables are empty.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final RegistrationService registrationService;

    public DataSeeder(StudentRepository studentRepository,
                      CourseRepository courseRepository,
                      RegistrationService registrationService) {
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.registrationService = registrationService;
    }

    @Override
    public void run(String... args) {
        if (studentRepository.count() > 0 || courseRepository.count() > 0) {
            log.info("Database already contains records. Skipping sample data seeding.");
            return;
        }

        log.info("Seeding initial sample students, courses, and enrollments into MySQL...");

        ArrayList<Student> students = new ArrayList<>();
        students.add(new Student("STU-2026-001", "Aarav Sharma", "aarav.sharma@vertex.edu", "+91-9876543210", "Computer Science", 5, "Male", LocalDate.of(2004, 3, 14)));
        students.add(new Student("STU-2026-002", "Priya Nair", "priya.nair@vertex.edu", "+91-9876543211", "Computer Science", 5, "Female", LocalDate.of(2004, 7, 22)));
        students.add(new Student("STU-2026-003", "Rohan Verma", "rohan.verma@vertex.edu", "+91-9876543212", "Data Science", 3, "Male", LocalDate.of(2005, 1, 9)));
        students.add(new Student("STU-2026-004", "Ananya Iyer", "ananya.iyer@vertex.edu", "+91-9876543213", "Data Science", 5, "Female", LocalDate.of(2004, 11, 5)));
        students.add(new Student("STU-2026-005", "Kabir Mehta", "kabir.mehta@vertex.edu", "+91-9876543214", "Information Technology", 3, "Male", LocalDate.of(2005, 4, 18)));
        students.add(new Student("STU-2026-006", "Sneha Kulkarni", "sneha.kulkarni@vertex.edu", "+91-9876543215", "Electronics", 5, "Female", LocalDate.of(2004, 8, 29)));
        students.add(new Student("STU-2026-007", "Vikramaditya Rao", "vikram.rao@vertex.edu", "+91-9876543216", "Computer Science", 7, "Male", LocalDate.of(2003, 12, 2)));
        students.add(new Student("STU-2026-008", "Meera Krishnan", "meera.krishnan@vertex.edu", "+91-9876543217", "Information Technology", 5, "Female", LocalDate.of(2004, 5, 17)));
        students.add(new Student("STU-2026-009", "Siddharth Joshi", "siddharth.joshi@vertex.edu", "+91-9876543218", "Mechanical", 3, "Male", LocalDate.of(2005, 6, 25)));
        students.add(new Student("STU-2026-010", "Diya Banerjee", "diya.banerjee@vertex.edu", "+91-9876543219", "Business Analytics", 5, "Female", LocalDate.of(2004, 9, 12)));
        students.add(new Student("STU-2026-011", "Aditya Deshmukh", "aditya.deshmukh@vertex.edu", "+91-9876543220", "Electronics", 3, "Male", LocalDate.of(2005, 2, 27)));
        students.add(new Student("STU-2026-012", "Ishita Chatterjee", "ishita.chatterjee@vertex.edu", "+91-9876543221", "Computer Science", 3, "Female", LocalDate.of(2005, 10, 8)));

        studentRepository.saveAll(students);

        ArrayList<Course> courses = new ArrayList<>();
        courses.add(new Course("CS301", "Data Structures & Algorithms", "Computer Science", "Dr. Rajeshwari Menon",
                "Core algorithmic design, trees, graphs, dynamic programming, and asymptotic complexity analysis.", 40, 40, 3, 4));
        courses.add(new Course("CS502", "Enterprise Java & Spring Boot", "Computer Science", "Prof. Arvind Subramanian",
                "Building scalable RESTful microservices with Java 17, Spring Boot, JPA, and relational databases.", 4, 4, 5, 4));
        courses.add(new Course("DS401", "Machine Learning Foundations", "Data Science", "Dr. Nandini Bose",
                "Supervised and unsupervised learning, feature engineering, model evaluation, and gradient methods.", 30, 30, 5, 4));
        courses.add(new Course("IT305", "Database Management Systems", "Information Technology", "Prof. K. Venkataraman",
                "Relational modeling, SQL optimization, ACID transactions, indexing, and concurrency control.", 35, 35, 3, 4));
        courses.add(new Course("EC402", "Embedded Systems & IoT", "Electronics", "Dr. Harishankar Pillai",
                "Microcontroller architecture, real-time interfacing, sensor networks, and low-power firmware.", 25, 25, 5, 3));
        courses.add(new Course("BA404", "Applied Business Intelligence", "Business Analytics", "Prof. Shalini Kapoor",
                "KPI modeling, executive dashboards, predictive forecasting, and SQL analytics pipelines.", 25, 25, 5, 3));
        courses.add(new Course("ME302", "Computer-Aided Design & Simulation", "Mechanical", "Dr. Prashant Kulkarni",
                "Parametric 3D modeling, finite element fundamentals, and tolerance engineering.", 20, 20, 3, 3));
        courses.add(new Course("CS701", "Cloud Native Architecture", "Computer Science", "Dr. Vikram Sethi",
                "Container orchestration, distributed tracing, resilient API gateways, and cloud deployment patterns.", 30, 30, 7, 4));

        courseRepository.saveAll(courses);

        // Register sample enrollments via RegistrationService so seat counts remain exact
        // Note: CS502 has maxSeats=4 and 4 enrollments so it starts as a FULL course for dashboard/testing!
        Long[][] initialPairs = {
                {students.get(0).getId(), courses.get(1).getId()},
                {students.get(1).getId(), courses.get(1).getId()},
                {students.get(3).getId(), courses.get(1).getId()},
                {students.get(6).getId(), courses.get(1).getId()},

                {students.get(0).getId(), courses.get(0).getId()},
                {students.get(2).getId(), courses.get(0).getId()},
                {students.get(4).getId(), courses.get(0).getId()},
                {students.get(11).getId(), courses.get(0).getId()},

                {students.get(1).getId(), courses.get(2).getId()},
                {students.get(3).getId(), courses.get(2).getId()},
                {students.get(7).getId(), courses.get(2).getId()},
                {students.get(9).getId(), courses.get(2).getId()},

                {students.get(2).getId(), courses.get(3).getId()},
                {students.get(4).getId(), courses.get(3).getId()},
                {students.get(7).getId(), courses.get(3).getId()},
                {students.get(11).getId(), courses.get(3).getId()},

                {students.get(5).getId(), courses.get(4).getId()},
                {students.get(10).getId(), courses.get(4).getId()},
                {students.get(9).getId(), courses.get(5).getId()},
                {students.get(8).getId(), courses.get(6).getId()},
                {students.get(6).getId(), courses.get(7).getId()}
        };

        for (Long[] pair : initialPairs) {
            registrationService.registerStudent(pair[0], pair[1]);
        }

        log.info("Sample data seeding completed: {} students, {} courses, {} enrollments.",
                students.size(), courses.size(), initialPairs.length);
    }
}
```

## 31. `src/main/java/com/college/courseregistration/config/WebConfig.java`

```java
package com.college.courseregistration.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Web MVC configuration allowing local development clients and static resource serving.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("*")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*");
    }
}
```

## 32. `src/test/java/com/college/courseregistration/RegistrationServiceTest.java`

```java
package com.college.courseregistration;

import com.college.courseregistration.dto.EnrollmentResponse;
import com.college.courseregistration.exception.CourseFullException;
import com.college.courseregistration.exception.CourseNotFoundException;
import com.college.courseregistration.exception.DuplicateRegistrationException;
import com.college.courseregistration.exception.StudentNotFoundException;
import com.college.courseregistration.model.Course;
import com.college.courseregistration.model.Enrollment;
import com.college.courseregistration.model.EnrollmentStatus;
import com.college.courseregistration.model.Student;
import com.college.courseregistration.repository.CourseRepository;
import com.college.courseregistration.repository.EnrollmentRepository;
import com.college.courseregistration.repository.StudentRepository;
import com.college.courseregistration.service.RegistrationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RegistrationServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private EnrollmentRepository enrollmentRepository;

    @InjectMocks
    private RegistrationService registrationService;

    private Student student;
    private Course course;

    @BeforeEach
    void setUp() {
        student = new Student("STU-001", "Aarav Sharma", "aarav@vertex.edu", "9876543210",
                "Computer Science", 5, "Male", LocalDate.of(2004, 3, 14));
        student.setId(1L);

        course = new Course("CS301", "Data Structures", "Computer Science", "Dr. Menon",
                "Algorithms and data structures", 10, 5, 3, 4);
        course.setId(10L);
    }

    @Test
    void registerStudent_success_decrementsAvailableSeats() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(course));
        when(enrollmentRepository.findByStudentIdAndCourseId(1L, 10L)).thenReturn(Optional.empty());
        when(courseRepository.save(any(Course.class))).thenAnswer(inv -> inv.getArgument(0));
        when(enrollmentRepository.save(any(Enrollment.class))).thenAnswer(inv -> {
            Enrollment e = inv.getArgument(0);
            e.setId(100L);
            return e;
        });

        EnrollmentResponse response = registrationService.registerStudent(1L, 10L);

        assertNotNull(response);
        assertEquals(EnrollmentStatus.ENROLLED, response.getStatus());
        assertEquals(4, course.getAvailableSeats());
        assertEquals(4, response.getCourseAvailableSeats());
    }

    @Test
    void registerStudent_duplicate_throwsDuplicateRegistrationException() {
        Enrollment existing = new Enrollment(student, course, LocalDateTime.now(), EnrollmentStatus.ENROLLED);
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(course));
        when(enrollmentRepository.findByStudentIdAndCourseId(1L, 10L)).thenReturn(Optional.of(existing));

        assertThrows(DuplicateRegistrationException.class,
                () -> registrationService.registerStudent(1L, 10L));
        verify(courseRepository, never()).save(any());
    }

    @Test
    void registerStudent_courseFull_throwsCourseFullException() {
        course.setAvailableSeats(0);
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(course));
        when(enrollmentRepository.findByStudentIdAndCourseId(1L, 10L)).thenReturn(Optional.empty());

        assertThrows(CourseFullException.class,
                () -> registrationService.registerStudent(1L, 10L));
        assertEquals(0, course.getAvailableSeats());
    }

    @Test
    void registerStudent_invalidStudent_throwsStudentNotFoundException() {
        when(studentRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(StudentNotFoundException.class,
                () -> registrationService.registerStudent(999L, 10L));
    }

    @Test
    void registerStudent_invalidCourse_throwsCourseNotFoundException() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(999L)).thenReturn(Optional.empty());

        assertThrows(CourseNotFoundException.class,
                () -> registrationService.registerStudent(1L, 999L));
    }

    @Test
    void cancelEnrollment_success_restoresAvailableSeat() {
        course.setAvailableSeats(4);
        Enrollment enrollment = new Enrollment(student, course, LocalDateTime.now(), EnrollmentStatus.ENROLLED);
        enrollment.setId(55L);

        when(enrollmentRepository.findById(55L)).thenReturn(Optional.of(enrollment));
        when(courseRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(course));
        when(courseRepository.save(any(Course.class))).thenAnswer(inv -> inv.getArgument(0));
        when(enrollmentRepository.save(any(Enrollment.class))).thenAnswer(inv -> inv.getArgument(0));

        EnrollmentResponse response = registrationService.cancelEnrollment(55L);

        assertEquals(EnrollmentStatus.CANCELLED, response.getStatus());
        assertEquals(5, course.getAvailableSeats());
    }
}
```

