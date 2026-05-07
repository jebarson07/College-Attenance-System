package com.attendance.controller;

import java.util.UUID;

import com.attendance.model.User;
import com.attendance.repository.UserRepository;
import com.attendance.security.JwtUtil;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepo;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        System.out.println("Login attempt for: " + req.email());
        User user = userRepo.findByEmail(req.email()).orElse(null);
        if (user == null) {
            System.out.println("User not found: " + req.email());
            return ResponseEntity.status(401).body(new ErrorResponse("Invalid credentials"));
        }
        if (!encoder.matches(req.password(), user.getPasswordHash())) {
            System.out.println("Password mismatch for: " + req.email());
            return ResponseEntity.status(401).body(new ErrorResponse("Invalid credentials"));
        }

        if (!user.isActive()) {
            return ResponseEntity.status(403).body(new ErrorResponse("Account deactivated"));
        }
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return ResponseEntity.ok(new LoginResponse(
            token, user.getId(), user.getName(),
            user.getEmail(), user.getRole().name(),
            user.getDepartment() != null ? user.getDepartment().name() : null,
            user.getYear(), user.getRollNumber()));
    }

    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {}
    public record LoginResponse(String token, UUID id, String name, String email,
                                String role, String department, Integer year, String rollNumber) {}
    public record ErrorResponse(String message) {}
}
