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
