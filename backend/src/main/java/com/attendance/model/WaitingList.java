package com.attendance.model;

import java.util.UUID;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "waiting_list")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class WaitingList {

    @Id
    @Builder.Default
    private UUID id = UUID.randomUUID();

    private UUID sessionId;

    private UUID studentId;

    private LocalDateTime scannedAt;

    private LocalDateTime resolvedAt;

    @Builder.Default
    private WaitingListOutcome outcome = WaitingListOutcome.PENDING;

    public enum WaitingListOutcome { PENDING, PRESENT_LATE, ABSENT }
}
