package com.attendance.service;

import com.attendance.model.Attendance;
import com.attendance.model.Session;
import com.attendance.model.User;
import com.attendance.repository.AttendanceRepository;
import com.attendance.repository.SessionRepository;
import com.attendance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final AttendanceRepository attendanceRepo;
    private final SessionRepository sessionRepo;
    private final UserRepository userRepo;

    public byte[] generateTeacherReport(UUID teacherId) throws IOException {
        List<Session> sessions = sessionRepo.findAll().stream()
                .filter(s -> teacherId.equals(s.getTeacherId()))
                .toList();

        return createExcelReport("Teacher Attendance Report", sessions);
    }

    public byte[] generateAdminReport(User.Department dept, Integer year) throws IOException {
        List<Session> sessions = sessionRepo.findAll().stream()
                .filter(s -> (dept == null || dept.equals(s.getDepartment())))
                .filter(s -> (year == null || year.equals(s.getYear())))
                .toList();

        return createExcelReport("System Attendance Report", sessions);
    }

    private byte[] createExcelReport(String title, List<Session> sessions) throws IOException {
        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Attendance");

            // Style for headers
            CellStyle headerStyle = workbook.createCellStyle();
            headerStyle.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);

            // Create header row
            Row headerRow = sheet.createRow(0);
            String[] columns = {"Date", "Time", "Department", "Year", "Student Name", "Roll Number", "Status", "Arrival Type"};
            for (int i = 0; i < columns.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowIdx = 1;
            DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
            DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("HH:mm:ss");

            for (Session session : sessions) {
                List<Attendance> attendances = attendanceRepo.findBySessionId(session.getId());
                for (Attendance attendance : attendances) {
                    User student = userRepo.findById(attendance.getStudentId()).orElse(null);
                    Row row = sheet.createRow(rowIdx++);

                    LocalDateTime markedAt = attendance.getMarkedAt() != null ? attendance.getMarkedAt() : session.getStartedAt();
                    
                    row.createCell(0).setCellValue(markedAt.format(dateFormatter));
                    row.createCell(1).setCellValue(markedAt.format(timeFormatter));
                    row.createCell(2).setCellValue(student != null && student.getDepartment() != null ? student.getDepartment().toString() : (session.getDepartment() != null ? session.getDepartment().toString() : "N/A"));
                    row.createCell(3).setCellValue(student != null && student.getYear() != null ? student.getYear().toString() : (session.getYear() != null ? session.getYear().toString() : "N/A"));
                    row.createCell(4).setCellValue(student != null ? student.getName() : "Unknown");
                    row.createCell(5).setCellValue(student != null ? student.getRollNumber() : "N/A");
                    row.createCell(6).setCellValue(attendance.getStatus().toString());
                    row.createCell(7).setCellValue(attendance.getArrivalType() != null ? attendance.getArrivalType().toString() : "NORMAL");
                }
            }

            // Auto-size columns
            for (int i = 0; i < columns.length; i++) {
                sheet.autoSizeColumn(i);
            }

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            workbook.write(baos);
            return baos.toByteArray();
        }
    }
}
