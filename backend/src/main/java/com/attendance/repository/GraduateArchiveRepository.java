package com.attendance.repository;

import java.util.UUID;

import com.attendance.model.GraduateArchive;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface GraduateArchiveRepository extends MongoRepository<GraduateArchive, UUID> {
}
