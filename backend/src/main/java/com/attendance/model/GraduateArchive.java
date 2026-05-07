package com.attendance.model;

import java.util.UUID;

import lombok.*;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "graduate_archive")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class GraduateArchive {

    @Builder.Default
    private UUID id = UUID.randomUUID();

    private UUID originalStudentId;

    private String name;

    private String rollNumber;

    private User.Department department;

    private String graduatedAcademicYear;

    private LocalDateTime archivedAt;

    private String attendanceSnapshot;
}
