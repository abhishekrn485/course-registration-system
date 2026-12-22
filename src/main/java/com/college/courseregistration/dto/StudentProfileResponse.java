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
