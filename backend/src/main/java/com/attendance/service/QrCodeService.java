package com.attendance.service;

import java.util.UUID;

import com.attendance.model.User;
import com.attendance.repository.UserRepository;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.qrcode.QRCodeWriter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import com.google.zxing.EncodeHintType;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import java.io.ByteArrayOutputStream;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;


@Service
@RequiredArgsConstructor
@Slf4j
public class QrCodeService {

    private final UserRepository userRepo;

    public String generateQrBase64(UUID studentId) {
        User student = userRepo.findById(studentId).orElseThrow();
        String content = student.getRollNumber();
        if (content == null || content.trim().isEmpty()) {
            throw new RuntimeException("Student does not have a roll number assigned");
        }
        try {
            Map<EncodeHintType, Object> hints = new HashMap<>();
            hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.H);
            hints.put(EncodeHintType.CHARACTER_SET, "UTF-8");
            hints.put(EncodeHintType.MARGIN, 1); // Small margin to maximize QR size

            var matrix = new QRCodeWriter().encode(content, BarcodeFormat.QR_CODE, 350, 350, hints);
            var baos = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(matrix, "PNG", baos);
            return Base64.getEncoder().encodeToString(baos.toByteArray());
        } catch (Exception e) {
            log.error("QR generation failed for student {}: {}", studentId, e.getMessage());
            throw new RuntimeException("QR generation failed", e);
        }
    }
}
