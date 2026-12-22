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
