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
