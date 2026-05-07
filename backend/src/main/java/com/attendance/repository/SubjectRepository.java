package com.attendance.repository;

import com.attendance.model.Subject;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface SubjectRepository extends MongoRepository<Subject, UUID> {
}
