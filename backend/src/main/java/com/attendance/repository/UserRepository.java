package com.attendance.repository;

import java.util.UUID;

import com.attendance.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends MongoRepository<User, UUID> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    Optional<User> findByRollNumber(String rollNumber);
    List<User> findByRoleAndDepartmentAndYear(User.Role role, User.Department dept, int year);
    List<User> findByRoleAndDepartment(User.Role role, User.Department dept);
    List<User> findByRole(User.Role role);
    List<User> findByRoleAndYear(User.Role role, int year);
}
