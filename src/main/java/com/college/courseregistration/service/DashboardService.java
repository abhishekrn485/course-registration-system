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
