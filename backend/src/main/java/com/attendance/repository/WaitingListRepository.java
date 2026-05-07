package com.attendance.repository;

import java.util.UUID;

import com.attendance.model.WaitingList;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface WaitingListRepository extends MongoRepository<WaitingList, UUID> {
    List<WaitingList> findBySessionIdAndOutcome(UUID sessionId, WaitingList.WaitingListOutcome outcome);
    Optional<WaitingList> findBySessionIdAndStudentId(UUID sessionId, UUID studentId);
}
