package com.attendance.model;

import java.util.UUID;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "subjects")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Subject {

    @Id
    @Builder.Default
    private UUID id = UUID.randomUUID();

    private String name;

    private User.Department department;

    private Integer year; // 1-4

    private UUID teacherId;
}
