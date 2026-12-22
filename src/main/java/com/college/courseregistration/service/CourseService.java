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
