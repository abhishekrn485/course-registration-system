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
