package com.attendance.controller;

import java.util.UUID;

import com.attendance.model.Attendance;
import com.attendance.service.AttendanceService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/sessions")
@RequiredArgsConstructor
public class SessionController {

    private final AttendanceService attendanceService;

    @PostMapping("/start")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<?> startSession(@Valid @RequestBody StartRequest req) {
        var session = attendanceService.startSession(req.teacherId(), req.subjectId());
        return ResponseEntity.ok(session);
    }

    @GetMapping("/teacher/{teacherId}")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<?> getTeacherSessions(@PathVariable UUID teacherId) {
        return ResponseEntity.ok(attendanceService.getTeacherSessions(teacherId));
    }

    @PostMapping("/{id}/scan")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<?> scan(@PathVariable UUID id, @RequestBody ScanRequest req) {
        var result = attendanceService.scanStudent(id, req.rollNumber());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}/waiting-list")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    public ResponseEntity<?> waitingList(@PathVariable UUID id) {
        return ResponseEntity.ok("Waiting list for session " + id);
    }

    @PostMapping("/{id}/confirm-late/{studentId}")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<?> confirmLate(@PathVariable UUID id, @PathVariable UUID studentId) {
        attendanceService.confirmLate(id, studentId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/end")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<?> endSession(@PathVariable UUID id) {
        attendanceService.endSession(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/attendance/{id}/edit")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<?> editAttendance(@PathVariable UUID id,
                                             @Valid @RequestBody EditRequest req) {
        attendanceService.editAttendance(id,
            req.editorId(),
            Attendance.AttendanceStatus.valueOf(req.newStatus()),
            req.reason());
        return ResponseEntity.ok().build();
    }

    public record StartRequest(@NotNull UUID teacherId, @NotNull UUID subjectId) {}
    public record ScanRequest(@NotBlank String rollNumber) {}
    public record EditRequest(@NotNull UUID editorId,
                              @NotBlank String newStatus,
                              @NotBlank String reason) {}
}
