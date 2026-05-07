package com.attendance.service;

import java.util.UUID;
import com.attendance.model.*;
import com.attendance.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class YearPromotionService {

    private final UserRepository userRepo;
    private final AttendanceRepository attendanceRepo;
    private final GraduateArchiveRepository archiveRepo;
    private final ObjectMapper objectMapper;

    @Transactional
    public PromotionResult promoteYear(String academicYear, List<UUID> excludedIds) {
        int promoted = 0, skipped = 0;
        for (int year = 3; year >= 1; year--) {
            for (User student : userRepo.findByRoleAndYear(User.Role.STUDENT, year)) {
                if (excludedIds != null && excludedIds.contains(student.getId())) {
                    skipped++; continue;
                }
                student.setYear(year + 1);
                userRepo.save(student);
                promoted++;
            }
        }
        return new PromotionResult(promoted, skipped, "Done for " + academicYear);
    }

    @Transactional
    public void archiveAndRemoveGraduates(String academicYear) {
        for (User student : userRepo.findByRoleAndYear(User.Role.STUDENT, 4)) {
            try {
                String snapshot = objectMapper.writeValueAsString(
                    attendanceRepo.findByStudentId(student.getId()));
                archiveRepo.save(GraduateArchive.builder()
                    .originalStudentId(student.getId())
                    .name(student.getName())
                    .rollNumber(student.getRollNumber())
                    .department(student.getDepartment())
                    .graduatedAcademicYear(academicYear)
                    .archivedAt(LocalDateTime.now())
                    .attendanceSnapshot(snapshot)
                    .build());
                userRepo.delete(student);
            } catch (Exception e) {
                throw new RuntimeException("Archive failed for " + student.getName(), e);
            }
        }
    }

    public record PromotionResult(int promoted, int skipped, String message) {}
}
