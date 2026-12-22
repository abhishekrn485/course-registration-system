package com.college.courseregistration.service;

import com.college.courseregistration.dto.EnrollmentResponse;
import com.college.courseregistration.dto.StudentProfileResponse;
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

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Service managing Student CRUD operations, profile aggregation, and search using ArrayList collections.
 */
@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;

    public StudentService(StudentRepository studentRepository,
                          EnrollmentRepository enrollmentRepository,
                          CourseRepository courseRepository) {
        this.studentRepository = studentRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.courseRepository = courseRepository;
    }

    /**
     * Retrieves all students from MySQL into an ArrayList and applies optional search/department/semester filters.
     */
    public ArrayList<Student> getStudents(String search, String department, Integer semester) {
        ArrayList<Student> allStudents = new ArrayList<>(studentRepository.findAllByOrderByIdDesc());
        ArrayList<Student> filteredStudents = new ArrayList<>();

        String query = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        String deptFilter = department == null ? "" : department.trim();

        for (Student student : allStudents) {
            boolean matchesSearch = query.isEmpty()
                    || student.getStudentCode().toLowerCase(Locale.ROOT).contains(query)
                    || student.getName().toLowerCase(Locale.ROOT).contains(query)
                    || student.getEmail().toLowerCase(Locale.ROOT).contains(query)
                    || student.getDepartment().toLowerCase(Locale.ROOT).contains(query);

            boolean matchesDept = deptFilter.isEmpty()
                    || deptFilter.equalsIgnoreCase("ALL")
                    || student.getDepartment().equalsIgnoreCase(deptFilter);

            boolean matchesSemester = semester == null
                    || student.getSemester().equals(semester);

            if (matchesSearch && matchesDept && matchesSemester) {
                filteredStudents.add(student);
            }
        }
        return filteredStudents;
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException("Student not found with ID: " + id));
    }

    public StudentProfileResponse getStudentProfile(Long id) {
        Student student = getStudentById(id);
        List<Enrollment> rawEnrollments = enrollmentRepository.findByStudentIdOrderByEnrollmentDateDesc(id);
        ArrayList<EnrollmentResponse> enrollmentDtos = new ArrayList<>();
        long activeCount = 0;
        int totalCredits = 0;

        for (Enrollment enrollment : rawEnrollments) {
            enrollmentDtos.add(EnrollmentResponse.fromEntity(enrollment));
            if (enrollment.getStatus() == EnrollmentStatus.ENROLLED) {
                activeCount++;
                totalCredits += enrollment.getCourse().getCredits();
            }
        }
        return new StudentProfileResponse(student, activeCount, totalCredits, enrollmentDtos);
    }

    @Transactional
    public Student createStudent(Student student) {
        normalizeStudentFields(student);
        validateUniquenessForCreate(student);
        return studentRepository.save(student);
    }

    @Transactional
    public Student updateStudent(Long id, Student updated) {
        Student existing = getStudentById(id);
        normalizeStudentFields(updated);
        validateUniquenessForUpdate(id, updated);

        existing.setStudentCode(updated.getStudentCode());
        existing.setName(updated.getName());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setDepartment(updated.getDepartment());
        existing.setSemester(updated.getSemester());
        existing.setGender(updated.getGender());
        existing.setDateOfBirth(updated.getDateOfBirth());

        return studentRepository.save(existing);
    }

    /**
     * Deletes a student and restores seats for any active course enrollments inside a single transaction.
     */
    @Transactional
    public void deleteStudent(Long id) {
        Student student = getStudentById(id);
        ArrayList<Enrollment> studentEnrollments = new ArrayList<>(
                enrollmentRepository.findByStudentIdOrderByEnrollmentDateDesc(id)
        );

        for (Enrollment enrollment : studentEnrollments) {
            if (enrollment.getStatus() == EnrollmentStatus.ENROLLED) {
                Course lockedCourse = courseRepository.findByIdForUpdate(enrollment.getCourse().getId())
                        .orElse(enrollment.getCourse());
                int restoredSeats = Math.min(lockedCourse.getMaxSeats(), lockedCourse.getAvailableSeats() + 1);
                lockedCourse.setAvailableSeats(restoredSeats);
                courseRepository.save(lockedCourse);
            }
        }

        if (!studentEnrollments.isEmpty()) {
            enrollmentRepository.deleteByStudentId(id);
        }
        studentRepository.delete(student);
    }

    private void normalizeStudentFields(Student student) {
        student.setStudentCode(student.getStudentCode().trim().toUpperCase(Locale.ROOT));
        student.setName(student.getName().trim());
        student.setEmail(student.getEmail().trim().toLowerCase(Locale.ROOT));
        student.setPhone(student.getPhone().trim());
        student.setDepartment(student.getDepartment().trim());
        student.setGender(student.getGender().trim());
    }

    private void validateUniquenessForCreate(Student student) {
        if (studentRepository.existsByStudentCodeIgnoreCase(student.getStudentCode())) {
            throw new InvalidRegistrationException(
                    "A student with Student ID '" + student.getStudentCode() + "' already exists."
            );
        }
        if (studentRepository.existsByEmailIgnoreCase(student.getEmail())) {
            throw new InvalidRegistrationException(
                    "A student with email '" + student.getEmail() + "' already exists."
            );
        }
    }

    private void validateUniquenessForUpdate(Long id, Student student) {
        if (studentRepository.existsByStudentCodeIgnoreCaseAndIdNot(student.getStudentCode(), id)) {
            throw new InvalidRegistrationException(
                    "Another student already uses Student ID '" + student.getStudentCode() + "'."
            );
        }
        if (studentRepository.existsByEmailIgnoreCaseAndIdNot(student.getEmail(), id)) {
            throw new InvalidRegistrationException(
                    "Another student already uses email '" + student.getEmail() + "'."
            );
        }
    }
}
