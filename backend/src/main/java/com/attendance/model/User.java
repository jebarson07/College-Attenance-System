package com.attendance.model;

import java.util.UUID;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {

    @Id
    @Builder.Default
    private UUID id = UUID.randomUUID();

    private String name;

    @Indexed(unique = true)
    private String email;

    private String passwordHash;

    private Role role;

    private Department department;

    private Integer year; // 1-4, for students only

    private String rollNumber;

    private String profilePictureUrl;

    private String fcmToken; // For push notifications

    @Builder.Default
    private boolean isActive = true;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    public enum Role { ADMIN, TEACHER, STUDENT }
    public enum Department { CSE, IT, ECE, EEE, MECH, CIVIL }
}
