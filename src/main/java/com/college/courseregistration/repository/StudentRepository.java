package com.college.courseregistration.repository;

import com.college.courseregistration.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByStudentCodeIgnoreCase(String studentCode);

    Optional<Student> findByEmailIgnoreCase(String email);

    boolean existsByStudentCodeIgnoreCase(String studentCode);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByStudentCodeIgnoreCaseAndIdNot(String studentCode, Long id);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    List<Student> findAllByOrderByIdDesc();
}
