package com.attendance.controller;

import java.util.UUID;

import com.attendance.model.User;
import com.attendance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/teachers")
@RequiredArgsConstructor
public class TeacherController {

    private final UserRepository userRepository;
    private final PasswordEncoder encoder;

    @GetMapping
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    public ResponseEntity<?> getAllTeachers() {
        List<TeacherDTO> teachers = userRepository.findAll().stream()
            .filter(u -> u.getRole() == User.Role.TEACHER)
            .map(u -> new TeacherDTO(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getDepartment() != null ? u.getDepartment().name() : "CSE",
                "Assigned Class"
            ))
            .collect(Collectors.toList());
        return ResponseEntity.ok(teachers);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteTeacher(@PathVariable UUID id) {
        userRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("Teacher deleted successfully"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateTeacher(@PathVariable UUID id, @RequestBody UpdateTeacherRequest req) {
        User teacher = userRepository.findById(id).orElseThrow(() -> new RuntimeException("Teacher not found"));
        if (req.name() != null) teacher.setName(req.name());
        if (req.email() != null) teacher.setEmail(req.email());
        if (req.password() != null && !req.password().isBlank()) {
            teacher.setPasswordHash(encoder.encode(req.password()));
        }
        userRepository.save(teacher);
        return ResponseEntity.ok(new MessageResponse("Teacher updated successfully"));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createTeacher(@RequestBody CreateTeacherRequest req) {
        String defaultPassword = req.email().split("@")[0] + "123";
        String passwordToUse = (req.password() != null && !req.password().isBlank()) ? req.password() : defaultPassword;

        User teacher = User.builder()
                .name(req.name())
                .email(req.email())
                .passwordHash(encoder.encode(passwordToUse))
                .role(User.Role.TEACHER)
                .department(User.Department.valueOf(req.department()))
                .isActive(true)
                .build();
        userRepository.save(teacher);
        return ResponseEntity.ok(new MessageResponse("Teacher created successfully with password: " + passwordToUse));
    }


    public record CreateTeacherRequest(String name, String email, String password, String department) {}


    public record TeacherDTO(UUID id, String name, String email, String department, String assignedClass) {}
    public record UpdateTeacherRequest(String name, String email, String password) {}
    public record MessageResponse(String message) {}

}
