package com.college.courseregistration;

import com.college.courseregistration.dto.EnrollmentResponse;
import com.college.courseregistration.exception.CourseFullException;
import com.college.courseregistration.exception.CourseNotFoundException;
import com.college.courseregistration.exception.DuplicateRegistrationException;
import com.college.courseregistration.exception.StudentNotFoundException;
import com.college.courseregistration.model.Course;
import com.college.courseregistration.model.Enrollment;
import com.college.courseregistration.model.EnrollmentStatus;
import com.college.courseregistration.model.Student;
import com.college.courseregistration.repository.CourseRepository;
import com.college.courseregistration.repository.EnrollmentRepository;
import com.college.courseregistration.repository.StudentRepository;
import com.college.courseregistration.service.RegistrationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RegistrationServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private EnrollmentRepository enrollmentRepository;

    @InjectMocks
    private RegistrationService registrationService;

    private Student student;
    private Course course;

    @BeforeEach
    void setUp() {
        student = new Student("STU-001", "Aarav Sharma", "aarav@vertex.edu", "9876543210",
                "Computer Science", 5, "Male", LocalDate.of(2004, 3, 14));
        student.setId(1L);

        course = new Course("CS301", "Data Structures", "Computer Science", "Dr. Menon",
                "Algorithms and data structures", 10, 5, 3, 4);
        course.setId(10L);
    }

    @Test
    void registerStudent_success_decrementsAvailableSeats() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(course));
        when(enrollmentRepository.findByStudentIdAndCourseId(1L, 10L)).thenReturn(Optional.empty());
        when(courseRepository.save(any(Course.class))).thenAnswer(inv -> inv.getArgument(0));
        when(enrollmentRepository.save(any(Enrollment.class))).thenAnswer(inv -> {
            Enrollment e = inv.getArgument(0);
            e.setId(100L);
            return e;
        });

        EnrollmentResponse response = registrationService.registerStudent(1L, 10L);

        assertNotNull(response);
        assertEquals(EnrollmentStatus.ENROLLED, response.getStatus());
        assertEquals(4, course.getAvailableSeats());
        assertEquals(4, response.getCourseAvailableSeats());
    }

    @Test
    void registerStudent_duplicate_throwsDuplicateRegistrationException() {
        Enrollment existing = new Enrollment(student, course, LocalDateTime.now(), EnrollmentStatus.ENROLLED);
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(course));
        when(enrollmentRepository.findByStudentIdAndCourseId(1L, 10L)).thenReturn(Optional.of(existing));

        assertThrows(DuplicateRegistrationException.class,
                () -> registrationService.registerStudent(1L, 10L));
        verify(courseRepository, never()).save(any());
    }

    @Test
    void registerStudent_courseFull_throwsCourseFullException() {
        course.setAvailableSeats(0);
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(course));
        when(enrollmentRepository.findByStudentIdAndCourseId(1L, 10L)).thenReturn(Optional.empty());

        assertThrows(CourseFullException.class,
                () -> registrationService.registerStudent(1L, 10L));
        assertEquals(0, course.getAvailableSeats());
    }

    @Test
    void registerStudent_invalidStudent_throwsStudentNotFoundException() {
        when(studentRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(StudentNotFoundException.class,
                () -> registrationService.registerStudent(999L, 10L));
    }

    @Test
    void registerStudent_invalidCourse_throwsCourseNotFoundException() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(999L)).thenReturn(Optional.empty());

        assertThrows(CourseNotFoundException.class,
                () -> registrationService.registerStudent(1L, 999L));
    }

    @Test
    void cancelEnrollment_success_restoresAvailableSeat() {
        course.setAvailableSeats(4);
        Enrollment enrollment = new Enrollment(student, course, LocalDateTime.now(), EnrollmentStatus.ENROLLED);
        enrollment.setId(55L);

        when(enrollmentRepository.findById(55L)).thenReturn(Optional.of(enrollment));
        when(courseRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(course));
        when(courseRepository.save(any(Course.class))).thenAnswer(inv -> inv.getArgument(0));
        when(enrollmentRepository.save(any(Enrollment.class))).thenAnswer(inv -> inv.getArgument(0));

        EnrollmentResponse response = registrationService.cancelEnrollment(55L);

        assertEquals(EnrollmentStatus.CANCELLED, response.getStatus());
        assertEquals(5, course.getAvailableSeats());
    }
}
