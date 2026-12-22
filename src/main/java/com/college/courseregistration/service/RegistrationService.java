package com.college.courseregistration.service;

import com.college.courseregistration.dto.EnrollmentResponse;
import com.college.courseregistration.exception.CourseFullException;
import com.college.courseregistration.exception.CourseNotFoundException;
import com.college.courseregistration.exception.DuplicateRegistrationException;
import com.college.courseregistration.exception.InvalidRegistrationException;
import com.college.courseregistration.exception.StudentNotFoundException;
import com.college.courseregistration.model.Course;
import com.college.courseregistration.model.Enrollment;
import com.college.courseregistration.model.EnrollmentStatus;
import com.college.courseregistration.model.Student;
import com.college.courseregistration.repository.CourseRepository;
import com.college.courseregistration.repository.EnrollmentRepository;
import com.college.courseregistration.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Transactional service executing course registration and enrollment cancellation
 * with pessimistic row-level locking to guarantee seat integrity under concurrency.
 */
@Service
public class RegistrationService {

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    public RegistrationService(StudentRepository studentRepository,
                               CourseRepository courseRepository,
                               EnrollmentRepository enrollmentRepository) {
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    /**
     * Registers a student into a course atomically.
     * Uses pessimistic write lock on the Course row and DB unique constraint (student_id, course_id)
     * to prevent duplicate registrations and negative seats even under concurrent requests.
     */
    @Transactional
    public EnrollmentResponse registerStudent(Long studentId, Long courseId) {
        if (studentId == null || studentId <= 0) {
            throw new InvalidRegistrationException("Invalid student ID provided.");
        }
        if (courseId == null || courseId <= 0) {
            throw new InvalidRegistrationException("Invalid course ID provided.");
        }

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new StudentNotFoundException(
                        "Registration failed: Student not found with ID " + studentId
                ));

        // Lock the course row for update so simultaneous requests cannot oversell seats
        Course course = courseRepository.findByIdForUpdate(courseId)
                .orElseThrow(() -> new CourseNotFoundException(
                        "Registration failed: Course not found with ID " + courseId
                ));

        Optional<Enrollment> existingOpt = enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId);
        if (existingOpt.isPresent() && existingOpt.get().getStatus() == EnrollmentStatus.ENROLLED) {
            throw new DuplicateRegistrationException(
                    student.getName() + " (" + student.getStudentCode() + ") is already registered for "
                            + course.getCourseCode() + " - " + course.getCourseName() + "."
            );
        }

        if (course.getAvailableSeats() == null || course.getAvailableSeats() <= 0) {
            throw new CourseFullException(
                    "Course " + course.getCourseCode() + " (" + course.getCourseName()
                            + ") is currently full. No seats are available."
            );
        }

        int updatedSeats = course.getAvailableSeats() - 1;
        if (updatedSeats < 0) {
            throw new CourseFullException("Available seats cannot become negative for course " + course.getCourseCode());
        }
        course.setAvailableSeats(updatedSeats);
        courseRepository.save(course);

        Enrollment enrollment;
        if (existingOpt.isPresent()) {
            // Re-activate previously cancelled enrollment to preserve the unique (student_id, course_id) constraint
            enrollment = existingOpt.get();
            enrollment.setStatus(EnrollmentStatus.ENROLLED);
            enrollment.setEnrollmentDate(LocalDateTime.now());
        } else {
            enrollment = new Enrollment(student, course, LocalDateTime.now(), EnrollmentStatus.ENROLLED);
        }

        Enrollment saved = enrollmentRepository.save(enrollment);
        return EnrollmentResponse.fromEntity(saved);
    }

    /**
     * Cancels an active enrollment and restores one available seat to the course atomically.
     */
    @Transactional
    public EnrollmentResponse cancelEnrollment(Long enrollmentId) {
        if (enrollmentId == null || enrollmentId <= 0) {
            throw new InvalidRegistrationException("Invalid enrollment ID provided.");
        }

        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new InvalidRegistrationException(
                        "Enrollment record not found with ID: " + enrollmentId
                ));

        if (enrollment.getStatus() == EnrollmentStatus.CANCELLED) {
            throw new InvalidRegistrationException(
                    "Enrollment #" + enrollmentId + " is already cancelled."
            );
        }

        Course lockedCourse = courseRepository.findByIdForUpdate(enrollment.getCourse().getId())
                .orElseThrow(() -> new CourseNotFoundException(
                        "Associated course not found with ID: " + enrollment.getCourse().getId()
                ));

        enrollment.setStatus(EnrollmentStatus.CANCELLED);
        int restoredSeats = Math.min(lockedCourse.getMaxSeats(), lockedCourse.getAvailableSeats() + 1);
        lockedCourse.setAvailableSeats(restoredSeats);

        courseRepository.save(lockedCourse);
        Enrollment saved = enrollmentRepository.save(enrollment);
        return EnrollmentResponse.fromEntity(saved);
    }
}
