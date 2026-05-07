package com.attendance.service;

import java.util.UUID;

import com.attendance.model.*;
import com.attendance.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class AttendanceService {

    private final SessionRepository sessionRepo;
    private final AttendanceRepository attendanceRepo;
    private final WaitingListRepository waitingListRepo;
    private final UserRepository userRepo;
    private final NotificationService notificationService;

    @Value("${app.late-window-minutes:30}")
    private int lateWindowMinutes;

    // ─── Fetch Sessions ───────────────────────────────────────────────────────
    public List<Map<String, Object>> getTeacherSessions(UUID teacherId) {
        List<Session> sessions = sessionRepo.findByTeacherIdOrderByStartedAtDesc(teacherId);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Session s : sessions) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", s.getId().toString());
            map.put("subject", "Subject " + s.getSubjectId().toString().substring(0, 4));
            map.put("date", s.getDate().toString());
            map.put("startedAt", s.getStartedAt().toString());
            
            long present = attendanceRepo.findBySessionId(s.getId()).stream()
                    .filter(Attendance::countsAsPresent)
                    .count();
            long absent = attendanceRepo.findBySessionId(s.getId()).stream()
                    .filter(a -> a.getStatus() == Attendance.AttendanceStatus.ABSENT)
                    .count();
            
            map.put("present", present);
            map.put("absent", absent);
            result.add(map);
        }
        return result;
    }

    // ─── Start Session ────────────────────────────────────────────────────────
    @Transactional
    public Session startSession(UUID teacherId, UUID subjectId) {
        User teacher = userRepo.findById(teacherId).orElseThrow();
        Subject subject = new Subject(); // fetched via subject service in real impl
        subject.setId(subjectId);

        LocalDateTime now = LocalDateTime.now();
        Session session = Session.builder()
                .teacherId(teacher.getId())
                .subjectId(subjectId)
                .department(teacher.getDepartment())
                .year(teacher.getYear() != null ? teacher.getYear() : 1)
                .date(now.toLocalDate())
                .startedAt(now)
                .lateWindowExpiresAt(now.plusMinutes(lateWindowMinutes))
                .status(Session.SessionStatus.OPEN)
                .build();

        return sessionRepo.save(session);
    }

    // ─── Scan QR Code ─────────────────────────────────────────────────────────
    @Transactional
    public ScanResult scanStudent(UUID sessionId, String rollNumber) {
        Session session = sessionRepo.findById(sessionId).orElseThrow();
        User student = userRepo.findByRollNumber(rollNumber)
                .orElseThrow(() -> new RuntimeException("Student not found with roll number: " + rollNumber));
        UUID studentId = student.getId();
        LocalDateTime now = LocalDateTime.now();

        if (session.getStatus() == Session.SessionStatus.CLOSED) {
            return new ScanResult("SESSION_CLOSED", null, null);
        }

        // Already scanned?
        if (attendanceRepo.findBySessionIdAndStudentId(sessionId, studentId).isPresent()) {
            return new ScanResult("ALREADY_SCANNED", null, null);
        }

        // Within main window → mark PRESENT immediately
        // After window expiry → reject
        boolean withinLateWindow = now.isBefore(session.getLateWindowExpiresAt());

        if (withinLateWindow) {
            // If session started < 5 min ago, mark ON_TIME; else add to waiting list
            boolean onTime = now.isBefore(session.getStartedAt().plusMinutes(5));
            if (onTime) {
                Attendance a = Attendance.builder()
                        .sessionId(session.getId()).studentId(student.getId()).subjectId(session.getSubjectId())
                        .status(Attendance.AttendanceStatus.PRESENT)
                        .arrivalType(Attendance.ArrivalType.ON_TIME)
                        .markedAt(now)
                        .build();
                attendanceRepo.save(a);
                recalculateAndAlert(student.getId(), session.getSubjectId());
                return new ScanResult("PRESENT", student.getName(), student.getRollNumber());
            } else {
                // Add to waiting list
                WaitingList wl = WaitingList.builder()
                        .sessionId(session.getId()).studentId(student.getId())
                        .scannedAt(now)
                        .outcome(WaitingList.WaitingListOutcome.PENDING)
                        .build();
                waitingListRepo.save(wl);
                notificationService.sendWaitingListAdded(student, session.getSubjectId(),
                        "Subject " + session.getSubjectId(), session.getLateWindowExpiresAt());
                return new ScanResult("WAITING_LIST", student.getName(), student.getRollNumber());
            }
        } else {
            return new ScanResult("LATE_WINDOW_EXPIRED", null, null);
        }
    }

    // ─── Confirm Late Student ─────────────────────────────────────────────────
    @Transactional
    public void confirmLate(UUID sessionId, UUID studentId) {
        Session session = sessionRepo.findById(sessionId).orElseThrow();
        User student = userRepo.findById(studentId).orElseThrow();

        WaitingList wl = waitingListRepo.findBySessionIdAndStudentId(sessionId, studentId)
                .orElseThrow();
        wl.setOutcome(WaitingList.WaitingListOutcome.PRESENT_LATE);
        wl.setResolvedAt(LocalDateTime.now());
        waitingListRepo.save(wl);

        Attendance a = Attendance.builder()
                .sessionId(session.getId()).studentId(student.getId()).subjectId(session.getSubjectId())
                .status(Attendance.AttendanceStatus.PRESENT_LATE)
                .arrivalType(Attendance.ArrivalType.LATE)
                .markedAt(LocalDateTime.now())
                .build();
        attendanceRepo.save(a);
        recalculateAndAlert(studentId, session.getSubjectId());
    }

    // ─── End Session ──────────────────────────────────────────────────────────
    @Transactional
    public void endSession(UUID sessionId) {
        Session session = sessionRepo.findById(sessionId).orElseThrow();
        expireWaitingList(session);
        markAbsentees(session);
        session.setStatus(Session.SessionStatus.CLOSED);
        session.setEndedAt(LocalDateTime.now());
        sessionRepo.save(session);
    }

    // ─── Edit Attendance Post-Session ─────────────────────────────────────────
    @Transactional
    public void editAttendance(UUID attendanceId, UUID editorId,
                                Attendance.AttendanceStatus newStatus, String reason) {
        Attendance a = attendanceRepo.findById(attendanceId).orElseThrow();
        User editor = userRepo.findById(editorId).orElseThrow();

        a.setOriginalStatus(a.getStatus()); // preserve original
        a.setStatus(newStatus);
        a.setEditedById(editor.getId());
        a.setEditedAt(LocalDateTime.now());
        a.setOverrideReason(reason);
        attendanceRepo.save(a);

        recalculateAndAlert(a.getStudentId(), a.getSubjectId());
    }

    // ─── Scheduled: Auto-expire waiting list every minute ────────────────────
    @Scheduled(fixedRate = 60_000)
    @Transactional
    public void autoExpireWaitingLists() {
        List<Session> expiredSessions = sessionRepo.findByStatusAndLateWindowExpiresAtBefore(Session.SessionStatus.OPEN, LocalDateTime.now());
        for (Session session : expiredSessions) {
            expireWaitingList(session);
        }
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────
    private void expireWaitingList(Session session) {
        List<WaitingList> pending = waitingListRepo
                .findBySessionIdAndOutcome(session.getId(), WaitingList.WaitingListOutcome.PENDING);
        for (WaitingList wl : pending) {
            wl.setOutcome(WaitingList.WaitingListOutcome.ABSENT);
            wl.setResolvedAt(LocalDateTime.now());
            waitingListRepo.save(wl);
            // Mark absent in attendance
            Attendance a = Attendance.builder()
                    .sessionId(session.getId()).studentId(wl.getStudentId()).subjectId(session.getSubjectId())
                    .status(Attendance.AttendanceStatus.ABSENT)
                    .arrivalType(Attendance.ArrivalType.WAITING_LIST_EXPIRED)
                    .markedAt(wl.getScannedAt())
                    .build();
            attendanceRepo.save(a);
            User student = userRepo.findById(wl.getStudentId()).orElse(null);
            if (student != null) {
                notificationService.sendWaitingListExpired(student, session.getSubjectId(), "Subject " + session.getSubjectId());
                recalculateAndAlert(student.getId(), session.getSubjectId());
            }
        }
    }

    private void markAbsentees(Session session) {
        // All students in this class
        List<User> classStudents = userRepo.findByRoleAndDepartmentAndYear(
                User.Role.STUDENT, session.getDepartment(), session.getYear());
        for (User student : classStudents) {
            boolean alreadyMarked = attendanceRepo
                    .findBySessionIdAndStudentId(session.getId(), student.getId()).isPresent();
            if (!alreadyMarked) {
                Attendance a = Attendance.builder()
                        .sessionId(session.getId()).studentId(student.getId()).subjectId(session.getSubjectId())
                        .status(Attendance.AttendanceStatus.ABSENT)
                        .markedAt(session.getStartedAt())
                        .build();
                attendanceRepo.save(a);
                recalculateAndAlert(student.getId(), session.getSubjectId());
            }
        }
    }

    private void recalculateAndAlert(UUID studentId, UUID subjectId) {
        long present = attendanceRepo.countBySubjectIdAndStudentIdAndStatusIn(subjectId, studentId, List.of(Attendance.AttendanceStatus.PRESENT, Attendance.AttendanceStatus.PRESENT_LATE, Attendance.AttendanceStatus.MANUAL));
        long total = attendanceRepo.countBySubjectIdAndStudentIdAndStatusNot(subjectId, studentId, Attendance.AttendanceStatus.EXCUSED);
        
        if (total == 0) return;
        
        double pct = (double) present / total * 100;
        log.info("Recalculating attendance for student {} in subject {}: {}/{} ({}%)", studentId, subjectId, present, total, String.format("%.1f", pct));
        
        if (pct < 75.0) {
            log.warn("Low attendance detected for student {} ({}%). Sending alert.", studentId, String.format("%.1f", pct));
            notificationService.sendLowAttendanceAlert(studentId, subjectId, pct);
        }
    }

    public double getAttendancePercentage(UUID studentId) {
        long present = attendanceRepo.countByStudentIdAndStatusIn(studentId, List.of(Attendance.AttendanceStatus.PRESENT, Attendance.AttendanceStatus.PRESENT_LATE, Attendance.AttendanceStatus.MANUAL));
        long total = attendanceRepo.countByStudentIdAndStatusNot(studentId, Attendance.AttendanceStatus.EXCUSED);
        if (total == 0) {
            return 0.0;
        }
        return (double) present / total * 100.0;
    }

    // ─── DTO ─────────────────────────────────────────────────────────────────
    public record ScanResult(String status, String studentName, String rollNumber) {}
}
