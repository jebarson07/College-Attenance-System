package com.attendance.controller;

import java.util.UUID;

import com.attendance.model.User;
import com.attendance.repository.UserRepository;
import com.attendance.service.AttendanceService;
import com.attendance.service.QrCodeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/students")
@RequiredArgsConstructor
public class StudentController {
    private final AttendanceService attendanceService;
    private final QrCodeService qrCodeService;
    private final UserRepository userRepository;
    private final PasswordEncoder encoder;

    @GetMapping
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    public ResponseEntity<?> getAllStudents() {
        List<StudentDTO> students = userRepository.findAll().stream()
            .filter(u -> u.getRole() == User.Role.STUDENT)
            .map(u -> new StudentDTO(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getRollNumber(),
                u.getDepartment() != null ? u.getDepartment().name() : "CSE",
                u.getYear(),
                attendanceService.getAttendancePercentage(u.getId())
            ))
            .collect(Collectors.toList());
        return ResponseEntity.ok(students);
    }

    @GetMapping("/{id}/attendance")
    @PreAuthorize("hasAnyRole('STUDENT','TEACHER','ADMIN')")
    public ResponseEntity<?> getAttendance(@PathVariable UUID id) {
        double pct = attendanceService.getAttendancePercentage(id);
        return ResponseEntity.ok(new AttendanceSummary(id, pct));
    }

    @GetMapping("/{id}/qrcode")
    @PreAuthorize("hasAnyRole('STUDENT','TEACHER','ADMIN')")
    public ResponseEntity<?> getQrCode(@PathVariable UUID id) {
        try {
            String base64Qr = qrCodeService.generateQrBase64(id);
            return ResponseEntity.ok(new QrCodeResponse(base64Qr));
        } catch (java.util.NoSuchElementException e) {
            return ResponseEntity.status(404).body(new ErrorResponse("Student not found. Please log out and log in again."));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(new ErrorResponse("Failed to generate QR: " + e.getMessage()));
        } catch (Error e) {
            return ResponseEntity.status(500).body(new ErrorResponse("Server error (Missing dependency?): " + e.toString()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteStudent(@PathVariable UUID id) {
        userRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("Student deleted successfully"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateStudent(@PathVariable UUID id, @RequestBody UpdateStudentRequest req) {
        User student = userRepository.findById(id).orElseThrow(() -> new RuntimeException("Student not found"));
        if (req.name() != null) student.setName(req.name());
        if (req.email() != null) student.setEmail(req.email());
        if (req.password() != null && !req.password().isBlank()) {
            student.setPasswordHash(encoder.encode(req.password()));
        }
        if (req.rollNumber() != null) student.setRollNumber(req.rollNumber());
        if (req.year() > 0) student.setYear(req.year());
        userRepository.save(student);
        return ResponseEntity.ok(new MessageResponse("Student updated successfully"));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createStudent(@RequestBody CreateStudentRequest req) {
        String defaultPassword = req.email().split("@")[0] + "123";
        String passwordToUse = (req.password() != null && !req.password().isBlank()) ? req.password() : defaultPassword;

        User student = User.builder()
                .name(req.name())
                .email(req.email())
                .passwordHash(encoder.encode(passwordToUse))
                .role(User.Role.STUDENT)
                .department(User.Department.valueOf(req.department()))
                .year(req.year())
                .rollNumber(req.rollNumber())
                .isActive(true)
                .build();
        userRepository.save(student);
        return ResponseEntity.ok(new MessageResponse("Student created successfully with password: " + passwordToUse));
    }


    public record CreateStudentRequest(String name, String email, String password, String rollNumber, String department, int year) {}


    public record AttendanceSummary(UUID studentId, double overallPercentage) {}
    public record QrCodeResponse(String qrCodeBase64) {}
    public record StudentDTO(UUID id, String name, String email, String rollNumber, String department, int year, double attendanceOverall) {}
    public record MessageResponse(String message) {}
    public record UpdateStudentRequest(String name, String email, String password, String rollNumber, int year) {}
    public record ErrorResponse(String message) {}

}
