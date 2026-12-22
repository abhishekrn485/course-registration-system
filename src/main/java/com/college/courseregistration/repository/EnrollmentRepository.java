package com.college.courseregistration.repository;

import com.college.courseregistration.model.Enrollment;
import com.college.courseregistration.model.EnrollmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    Optional<Enrollment> findByStudentIdAndCourseId(Long studentId, Long courseId);

    boolean existsByStudentIdAndCourseIdAndStatus(Long studentId, Long courseId, EnrollmentStatus status);

    long countByCourseIdAndStatus(Long courseId, EnrollmentStatus status);

    long countByStudentIdAndStatus(Long studentId, EnrollmentStatus status);

    long countByStatus(EnrollmentStatus status);

    List<Enrollment> findByCourseIdAndStatusOrderByEnrollmentDateAsc(Long courseId, EnrollmentStatus status);

    List<Enrollment> findByStudentIdOrderByEnrollmentDateDesc(Long studentId);

    List<Enrollment> findByStatusOrderByEnrollmentDateDesc(EnrollmentStatus status);

    List<Enrollment> findAllByOrderByEnrollmentDateDesc();

    List<Enrollment> findTop10ByOrderByEnrollmentDateDesc();

    void deleteByStudentId(Long studentId);
}
