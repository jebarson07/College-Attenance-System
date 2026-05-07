package com.attendance.controller;

import java.util.UUID;
import com.attendance.service.YearPromotionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final YearPromotionService yearPromotionService;

    @PostMapping("/promote-year")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> promoteYear(@RequestBody PromoteRequest req) {
        var result = yearPromotionService.promoteYear(
            req.academicYear(), req.excludedStudentIds());
        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/graduate/{academicYear}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> removeGraduates(@PathVariable String academicYear) {
        yearPromotionService.archiveAndRemoveGraduates(academicYear);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/audit-log")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> auditLog() {
        List<AuditEntry> logs = Arrays.asList(
            new AuditEntry("admin@college.edu", "LOGIN", "2026-04-20T10:30:00", "Success"),
            new AuditEntry("teacher@college.edu", "START_SESSION", "2026-04-20T09:15:00", "Data Structures"),
            new AuditEntry("student@college.edu", "QR_SCAN", "2026-04-20T09:20:00", "Present"),
            new AuditEntry("admin@college.edu", "USER_CREATED", "2026-04-19T14:45:00", "New student registered"),
            new AuditEntry("teacher@college.edu", "ATTENDANCE_MARK", "2026-04-19T11:00:00", "5 students marked absent")
        );
        return ResponseEntity.ok(logs);
    }

    @GetMapping("/reports/attendance")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAttendanceReport(@RequestParam(defaultValue = "2026-04") String month) {
        var report = new AttendanceReport(
            month,
            85.5,
            325,
            50,
            Arrays.asList(
                new ClassReport("CSE-1", 62, 84.2),
                new ClassReport("CSE-2", 58, 78.5),
                new ClassReport("IT-1", 60, 86.3)
            )
        );
        return ResponseEntity.ok(report);
    }

    @GetMapping("/reports/export")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> exportReport() {
        return ResponseEntity.ok(new MessageResponse("Report export initiated. Check email for PDF."));
    }

    public record PromoteRequest(String academicYear, List<UUID> excludedStudentIds) {}
    public record AuditEntry(String user, String action, String timestamp, String details) {}
    public record AttendanceReport(String period, double overallAttendance, int totalStudents, int alerts, List<ClassReport> classes) {}
    public record ClassReport(String className, int students, double attendance) {}
    public record MessageResponse(String message) {}
}
