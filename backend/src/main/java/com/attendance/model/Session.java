package com.attendance.model;

import java.util.UUID;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Document(collection = "sessions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Session {

    @Id
    @Builder.Default
    private UUID id = UUID.randomUUID();

    private UUID teacherId;

    private UUID subjectId;

    private User.Department department;

    private Integer year;

    private LocalDate date;

    private LocalDateTime startedAt;

    private LocalDateTime endedAt;

    // 30-minute late window expiry
    private LocalDateTime lateWindowExpiresAt;

    @Builder.Default
    private SessionStatus status = SessionStatus.OPEN;

    public enum SessionStatus { OPEN, CLOSED }
}
