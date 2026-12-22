-- Reference MySQL Schema for Course Registration & Enrollment System
-- Note: Hibernate (ddl-auto=update) automatically creates/updates these tables,
-- and this script can also be executed manually in MySQL Workbench or CLI.

CREATE DATABASE IF NOT EXISTS course_registration_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE course_registration_db;

CREATE TABLE IF NOT EXISTS students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_code VARCHAR(30) NOT NULL,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(25) NOT NULL,
    department VARCHAR(100) NOT NULL,
    semester INT NOT NULL,
    gender VARCHAR(20) NOT NULL,
    date_of_birth DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_students_student_code UNIQUE (student_code),
    CONSTRAINT uk_students_email UNIQUE (email),
    INDEX idx_students_department (department),
    INDEX idx_students_name (name)
);

CREATE TABLE IF NOT EXISTS courses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    course_code VARCHAR(30) NOT NULL,
    course_name VARCHAR(150) NOT NULL,
    department VARCHAR(100) NOT NULL,
    faculty_name VARCHAR(120) NOT NULL,
    description TEXT,
    max_seats INT NOT NULL,
    available_seats INT NOT NULL,
    semester INT NOT NULL,
    credits INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_courses_course_code UNIQUE (course_code),
    CONSTRAINT chk_courses_max_seats CHECK (max_seats > 0),
    CONSTRAINT chk_courses_available_seats CHECK (available_seats >= 0 AND available_seats <= max_seats),
    INDEX idx_courses_department (department),
    INDEX idx_courses_semester (semester)
);

CREATE TABLE IF NOT EXISTS enrollments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    enrollment_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'ENROLLED',
    CONSTRAINT fk_enrollments_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_enrollments_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE RESTRICT,
    CONSTRAINT uk_enrollments_student_course UNIQUE (student_id, course_id),
    INDEX idx_enrollments_status (status),
    INDEX idx_enrollments_date (enrollment_date),
    INDEX idx_enrollments_course_status (course_id, status)
);
