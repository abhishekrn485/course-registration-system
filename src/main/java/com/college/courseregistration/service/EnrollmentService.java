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
