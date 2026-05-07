package com.attendance.service;

import java.util.UUID;

import com.attendance.model.Notification;
import com.attendance.model.User;
import com.attendance.repository.NotificationRepository;
import com.attendance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final UserRepository userRepo;
    private final NotificationRepository notificationRepo;

    public void sendLowAttendanceAlert(UUID studentId, UUID subjectId, double percentage) {
        userRepo.findById(studentId).ifPresent(student -> {
            String title = "Low Attendance Alert";
            String message = String.format("Your attendance for subject %s dropped to %.1f%%. Minimum: 75%%",
                subjectId, percentage);
                
            saveNotification(student, title, message, Notification.NotificationType.LOW_ATTENDANCE, percentage);
            sendPush(student, title, message);
        });
    }

    public void sendWaitingListAdded(User student, UUID subjectId, String subjectName, LocalDateTime expiresAt) {
        String title = "Late Arrival - Waiting List";
        String message = String.format("You are on the waiting list for %s. Report by %s.",
            subjectName, expiresAt.toLocalTime());
            
        saveNotification(student, title, message, Notification.NotificationType.WAITING_LIST_ADDED, null);
        sendPush(student, title, message);
    }

    public void sendWaitingListExpired(User student, UUID subjectId, String subjectName) {
        String title = "Marked Absent";
        String message = String.format("Your 30-minute grace window has expired for %s.", subjectName);
        
        saveNotification(student, title, message, Notification.NotificationType.WAITING_LIST_EXPIRED, null);
        sendPush(student, title, message);
    }

    private void saveNotification(User student, String title, String message, Notification.NotificationType type, Double pct) {
        notificationRepo.save(Notification.builder()
            .studentId(student.getId())
            .type(type)
            .title(title)
            .message(message)
            .attendancePercentage(pct)
            .build());
    }

    private void sendPush(User user, String title, String body) {
        if (user.getFcmToken() == null) return;
        log.info("PUSH -> {} | {} | {}", user.getEmail(), title, body);
    }
}
