package com.attendance.repository;

import java.util.UUID;

import com.attendance.model.Notification;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface NotificationRepository extends MongoRepository<Notification, UUID> {
    List<Notification> findByStudentIdOrderBySentAtDesc(UUID studentId);
    List<Notification> findByStudentIdAndReadFalse(UUID studentId);
}
