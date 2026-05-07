package com.attendance.model;

import java.util.UUID;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "notifications")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Notification {

    @Id
    @Builder.Default
    private UUID id = UUID.randomUUID();

    private UUID studentId;

    private NotificationType type;

    private Double attendancePercentage;

    private String title;
    private String message;

    @Builder.Default
    private boolean read = false;

    @Builder.Default
    private LocalDateTime sentAt = LocalDateTime.now();

    public enum NotificationType {
        LOW_ATTENDANCE, WAITING_LIST_ADDED, WAITING_LIST_EXPIRED, ATTENDANCE_EDITED
    }
}
