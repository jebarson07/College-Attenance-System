package com.attendance.repository;

import java.util.UUID;

import com.attendance.model.Session;
import com.attendance.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SessionRepository extends MongoRepository<Session, UUID> {
    List<Session> findByTeacherIdOrderByStartedAtDesc(UUID teacherId);
    List<Session> findByDepartmentAndYear(User.Department dept, int year);
    Optional<Session> findByDepartmentAndYearAndDate(User.Department dept, int year, LocalDate date);

    List<Session> findByStatusAndLateWindowExpiresAtBefore(Session.SessionStatus status, LocalDateTime now);
}
