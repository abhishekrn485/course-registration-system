package com.college.courseregistration.config;

import com.college.courseregistration.model.Course;
import com.college.courseregistration.model.Student;
import com.college.courseregistration.repository.CourseRepository;
import com.college.courseregistration.repository.StudentRepository;
import com.college.courseregistration.service.RegistrationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.ArrayList;

/**
 * Seeds realistic sample students, courses, and enrollments on initial startup
 * when the MySQL database tables are empty.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final RegistrationService registrationService;

    public DataSeeder(StudentRepository studentRepository,
                      CourseRepository courseRepository,
                      RegistrationService registrationService) {
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.registrationService = registrationService;
    }

    @Override
    public void run(String... args) {
        if (studentRepository.count() > 0 || courseRepository.count() > 0) {
            log.info("Database already contains records. Skipping sample data seeding.");
            return;
        }

        log.info("Seeding initial sample students, courses, and enrollments into MySQL...");

        ArrayList<Student> students = new ArrayList<>();
        students.add(new Student("STU-2026-001", "Aarav Sharma", "aarav.sharma@vertex.edu", "+91-9876543210", "Computer Science", 5, "Male", LocalDate.of(2004, 3, 14)));
        students.add(new Student("STU-2026-002", "Priya Nair", "priya.nair@vertex.edu", "+91-9876543211", "Computer Science", 5, "Female", LocalDate.of(2004, 7, 22)));
        students.add(new Student("STU-2026-003", "Rohan Verma", "rohan.verma@vertex.edu", "+91-9876543212", "Data Science", 3, "Male", LocalDate.of(2005, 1, 9)));
        students.add(new Student("STU-2026-004", "Ananya Iyer", "ananya.iyer@vertex.edu", "+91-9876543213", "Data Science", 5, "Female", LocalDate.of(2004, 11, 5)));
        students.add(new Student("STU-2026-005", "Kabir Mehta", "kabir.mehta@vertex.edu", "+91-9876543214", "Information Technology", 3, "Male", LocalDate.of(2005, 4, 18)));
        students.add(new Student("STU-2026-006", "Sneha Kulkarni", "sneha.kulkarni@vertex.edu", "+91-9876543215", "Electronics", 5, "Female", LocalDate.of(2004, 8, 29)));
        students.add(new Student("STU-2026-007", "Vikramaditya Rao", "vikram.rao@vertex.edu", "+91-9876543216", "Computer Science", 7, "Male", LocalDate.of(2003, 12, 2)));
        students.add(new Student("STU-2026-008", "Meera Krishnan", "meera.krishnan@vertex.edu", "+91-9876543217", "Information Technology", 5, "Female", LocalDate.of(2004, 5, 17)));
        students.add(new Student("STU-2026-009", "Siddharth Joshi", "siddharth.joshi@vertex.edu", "+91-9876543218", "Mechanical", 3, "Male", LocalDate.of(2005, 6, 25)));
        students.add(new Student("STU-2026-010", "Diya Banerjee", "diya.banerjee@vertex.edu", "+91-9876543219", "Business Analytics", 5, "Female", LocalDate.of(2004, 9, 12)));
        students.add(new Student("STU-2026-011", "Aditya Deshmukh", "aditya.deshmukh@vertex.edu", "+91-9876543220", "Electronics", 3, "Male", LocalDate.of(2005, 2, 27)));
        students.add(new Student("STU-2026-012", "Ishita Chatterjee", "ishita.chatterjee@vertex.edu", "+91-9876543221", "Computer Science", 3, "Female", LocalDate.of(2005, 10, 8)));

        studentRepository.saveAll(students);

        ArrayList<Course> courses = new ArrayList<>();
        courses.add(new Course("CS301", "Data Structures & Algorithms", "Computer Science", "Dr. Rajeshwari Menon",
                "Core algorithmic design, trees, graphs, dynamic programming, and asymptotic complexity analysis.", 40, 40, 3, 4));
        courses.add(new Course("CS502", "Enterprise Java & Spring Boot", "Computer Science", "Prof. Arvind Subramanian",
                "Building scalable RESTful microservices with Java 17, Spring Boot, JPA, and relational databases.", 4, 4, 5, 4));
        courses.add(new Course("DS401", "Machine Learning Foundations", "Data Science", "Dr. Nandini Bose",
                "Supervised and unsupervised learning, feature engineering, model evaluation, and gradient methods.", 30, 30, 5, 4));
        courses.add(new Course("IT305", "Database Management Systems", "Information Technology", "Prof. K. Venkataraman",
                "Relational modeling, SQL optimization, ACID transactions, indexing, and concurrency control.", 35, 35, 3, 4));
        courses.add(new Course("EC402", "Embedded Systems & IoT", "Electronics", "Dr. Harishankar Pillai",
                "Microcontroller architecture, real-time interfacing, sensor networks, and low-power firmware.", 25, 25, 5, 3));
        courses.add(new Course("BA404", "Applied Business Intelligence", "Business Analytics", "Prof. Shalini Kapoor",
                "KPI modeling, executive dashboards, predictive forecasting, and SQL analytics pipelines.", 25, 25, 5, 3));
        courses.add(new Course("ME302", "Computer-Aided Design & Simulation", "Mechanical", "Dr. Prashant Kulkarni",
                "Parametric 3D modeling, finite element fundamentals, and tolerance engineering.", 20, 20, 3, 3));
        courses.add(new Course("CS701", "Cloud Native Architecture", "Computer Science", "Dr. Vikram Sethi",
                "Container orchestration, distributed tracing, resilient API gateways, and cloud deployment patterns.", 30, 30, 7, 4));

        courseRepository.saveAll(courses);

        // Register sample enrollments via RegistrationService so seat counts remain exact
        // Note: CS502 has maxSeats=4 and 4 enrollments so it starts as a FULL course for dashboard/testing!
        Long[][] initialPairs = {
                {students.get(0).getId(), courses.get(1).getId()},
                {students.get(1).getId(), courses.get(1).getId()},
                {students.get(3).getId(), courses.get(1).getId()},
                {students.get(6).getId(), courses.get(1).getId()},

                {students.get(0).getId(), courses.get(0).getId()},
                {students.get(2).getId(), courses.get(0).getId()},
                {students.get(4).getId(), courses.get(0).getId()},
                {students.get(11).getId(), courses.get(0).getId()},

                {students.get(1).getId(), courses.get(2).getId()},
                {students.get(3).getId(), courses.get(2).getId()},
                {students.get(7).getId(), courses.get(2).getId()},
                {students.get(9).getId(), courses.get(2).getId()},

                {students.get(2).getId(), courses.get(3).getId()},
                {students.get(4).getId(), courses.get(3).getId()},
                {students.get(7).getId(), courses.get(3).getId()},
                {students.get(11).getId(), courses.get(3).getId()},

                {students.get(5).getId(), courses.get(4).getId()},
                {students.get(10).getId(), courses.get(4).getId()},
                {students.get(9).getId(), courses.get(5).getId()},
                {students.get(8).getId(), courses.get(6).getId()},
                {students.get(6).getId(), courses.get(7).getId()}
        };

        for (Long[] pair : initialPairs) {
            registrationService.registerStudent(pair[0], pair[1]);
        }

        log.info("Sample data seeding completed: {} students, {} courses, {} enrollments.",
                students.size(), courses.size(), initialPairs.length);
    }
}
