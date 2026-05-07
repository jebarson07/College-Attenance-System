package com.attendance;

import com.attendance.model.Subject;
import com.attendance.model.User;
import com.attendance.repository.SubjectRepository;
import com.attendance.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
@EnableScheduling
public class AttendanceApplication {
    public static void main(String[] args) {
        SpringApplication.run(AttendanceApplication.class, args);
    }

    @Bean
    public CommandLineRunner initDemo(UserRepository userRepo, SubjectRepository subjectRepo, PasswordEncoder encoder) {
        return args -> {
            // Create demo admin if not exists
            if (userRepo.findByEmail("admin@college.edu").isEmpty()) {
                User admin = User.builder()
                    .name("Admin User")
                    .email("admin@college.edu")
                    .passwordHash(encoder.encode("admin123"))
                    .role(User.Role.ADMIN)
                    .isActive(true)
                    .build();
                userRepo.save(admin);
                System.out.println("✓ Admin user created");
            }

            // Create demo teacher if not exists
            if (userRepo.findByEmail("teacher@college.edu").isEmpty()) {
                User teacher = User.builder()
                    .name("Teacher User")
                    .email("teacher@college.edu")
                    .passwordHash(encoder.encode("teacher123"))
                    .role(User.Role.TEACHER)
                    .department(User.Department.CSE)
                    .isActive(true)
                    .build();
                userRepo.save(teacher);
                System.out.println("✓ Teacher user created");
            }

            // Create demo student if not exists
            if (userRepo.findByEmail("student@college.edu").isEmpty()) {
                User student = User.builder()
                    .name("Student User")
                    .email("student@college.edu")
                    .passwordHash(encoder.encode("student123"))
                    .role(User.Role.STUDENT)
                    .department(User.Department.CSE)
                    .year(1)
                    .rollNumber("21CSE001")
                    .isActive(true)
                    .build();
                userRepo.save(student);
                System.out.println("✓ Student user created");
            }

            // Create additional demo students
            for (int i = 2; i <= 5; i++) {
                final int idx = i;
                String email = "student" + i + "@college.edu";
                if (userRepo.findByEmail(email).isEmpty()) {
                    User demoStudent = User.builder()
                        .name("Demo Student " + i)
                        .email(email)
                        .passwordHash(encoder.encode("student123"))
                        .role(User.Role.STUDENT)
                        .department(User.Department.CSE)
                        .year(idx % 4 + 1) // Years 1-4
                        .rollNumber(String.format("21CSE%03d", idx))
                        .isActive(true)
                        .build();
                    userRepo.save(demoStudent);
                }
            }
            // Create demo subjects if not exists
            if (subjectRepo.count() == 0) {
                subjectRepo.save(Subject.builder()
                        .name("Data Structures & Algorithms")
                        .department(User.Department.CSE)
                        .year(2)
                        .build());
                subjectRepo.save(Subject.builder()
                        .name("Database Management Systems")
                        .department(User.Department.CSE)
                        .year(2)
                        .build());
                subjectRepo.save(Subject.builder()
                        .name("Operating Systems")
                        .department(User.Department.CSE)
                        .year(2)
                        .build());
                subjectRepo.save(Subject.builder()
                        .name("Computer Networks")
                        .department(User.Department.CSE)
                        .year(2)
                        .build());
                subjectRepo.save(Subject.builder()
                        .name("Software Engineering")
                        .department(User.Department.CSE)
                        .year(2)
                        .build());
                System.out.println("✓ Demo subjects created");
            }
        };
    }
}
