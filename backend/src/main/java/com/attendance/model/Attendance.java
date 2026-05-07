package com.attendance.model;

import java.util.UUID;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "attendance")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Attendance {

    @Id
    @Builder.Default
    private UUID id = UUID.randomUUID();

    private UUID sessionId;

    private UUID subjectId;

    private UUID studentId;

    private AttendanceStatus status;

    @Builder.Default
    private ArrivalType arrivalType = ArrivalType.ON_TIME;

    private String overrideReason;

    private UUID editedById;

    private LocalDateTime editedAt;

    private AttendanceStatus originalStatus; // before teacher edit

    @CreatedDate
    private LocalDateTime markedAt;

    public enum AttendanceStatus {
        PRESENT, PRESENT_LATE, ABSENT, EXCUSED, MANUAL
    }

    public enum ArrivalType {
        ON_TIME, LATE, WAITING_LIST_EXPIRED
    }

    // Helper: does this status count towards attendance?
    public boolean countsAsPresent() {
        return status == AttendanceStatus.PRESENT
            || status == AttendanceStatus.PRESENT_LATE
            || status == AttendanceStatus.MANUAL;
    }
}
