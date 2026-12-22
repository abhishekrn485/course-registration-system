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
