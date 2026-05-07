package com.attendance.repository;

import java.util.UUID;

import com.attendance.model.Attendance;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends MongoRepository<Attendance, UUID> {
    List<Attendance> findByStudentId(UUID studentId);
    List<Attendance> findBySessionId(UUID sessionId);
    Optional<Attendance> findBySessionIdAndStudentId(UUID sessionId, UUID studentId);

    long countByStudentIdAndStatusIn(UUID studentId, List<Attendance.AttendanceStatus> statuses);
    long countByStudentIdAndStatusNot(UUID studentId, Attendance.AttendanceStatus status);

    long countBySubjectIdAndStudentIdAndStatusIn(UUID subjectId, UUID studentId, List<Attendance.AttendanceStatus> statuses);
    long countBySubjectIdAndStudentIdAndStatusNot(UUID subjectId, UUID studentId, Attendance.AttendanceStatus status);
}
