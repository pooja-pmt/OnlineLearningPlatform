package com.learnflow.controller;

import com.learnflow.config.JwtUtils;
import com.learnflow.model.User;
import com.learnflow.repository.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired private AuthenticationManager authManager;
    @Autowired private UserRepository userRepo;
    @Autowired private PasswordEncoder encoder;
    @Autowired private JwtUtils jwtUtils;

    // ---- DTOs (inline for clarity) ----

    @Getter @Setter @NoArgsConstructor
    static class LoginRequest {
        @Email @NotBlank String email;
        @NotBlank String password;
    }

    @Getter @Setter @NoArgsConstructor
    static class RegisterRequest {
        @NotBlank String name;
        @Email @NotBlank String email;
        @NotBlank @Size(min = 6) String password;
    }

    // ---- Endpoints ----

    /**
     * POST /api/auth/login
     * Body: { "email": "...", "password": "..." }
     * Returns: { "token": "...", "id": 1, "name": "...", "email": "...", "role": "STUDENT" }
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        Authentication auth = authManager.authenticate(
            new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword())
        );
        SecurityContextHolder.getContext().setAuthentication(auth);
        String token = jwtUtils.generateToken(auth);

        User user = userRepo.findByEmail(req.getEmail()).orElseThrow();
        return ResponseEntity.ok(Map.of(
            "token", token,
            "id", user.getId(),
            "name", user.getName(),
            "email", user.getEmail(),
            "role", user.getRole().name()
        ));
    }

    /**
     * POST /api/auth/register
     * Body: { "name": "...", "email": "...", "password": "..." }
     * Returns: { "message": "User registered successfully" }
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        if (userRepo.existsByEmail(req.getEmail())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email already in use."));
        }
        User user = User.builder()
            .name(req.getName())
            .email(req.getEmail())
            .password(encoder.encode(req.getPassword()))
            .role(User.Role.STUDENT)
            .build();
        userRepo.save(user);
        return ResponseEntity.ok(Map.of("message", "User registered successfully."));
    }

    /**
     * GET /api/auth/me  (requires Bearer token)
     * Returns the currently authenticated user's profile.
     */
    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication auth) {
        User user = userRepo.findByEmail(auth.getName()).orElseThrow();
        return ResponseEntity.ok(Map.of(
            "id", user.getId(),
            "name", user.getName(),
            "email", user.getEmail(),
            "role", user.getRole().name(),
            "enrolledCount", user.getEnrolledCourses().size()
        ));
    }
}
