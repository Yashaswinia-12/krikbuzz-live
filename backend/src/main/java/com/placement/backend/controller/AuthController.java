
package com.placement.backend.controller;

import com.placement.backend.entity.User;
import com.placement.backend.repository.UserRepository;
import com.placement.backend.security.JwtService;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Logger log =
            LoggerFactory.getLogger(AuthController.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/signup")
    public Map<String, Object> signup(@RequestBody SignupRequest request) {

        if (request.email() == null || request.password() == null ||
                request.name() == null || request.email().isBlank() ||
                request.password().isBlank() || request.name().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Name, email and password are required"
            );
        }

        String email = request.email().trim();

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered"
            );
        }

        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));

        User saved = userRepository.save(user);

        return createAuthResponse(saved);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody LoginRequest request) {

        if (request.email() == null || request.password() == null ||
                request.email().isBlank() || request.password().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Email and password are required"
            );
        }

        String email = request.email().trim();

        log.info("Login attempt received for email: {}", email);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> {
                    log.warn("Login failed: user not found");
                    return new ResponseStatusException(
                            HttpStatus.UNAUTHORIZED,
                            "Invalid email or password"
                    );
                });

        log.info("User found. Role: {}", user.getRole());

        boolean passwordMatches =
                passwordEncoder.matches(
                        request.password(),
                        user.getPassword()
                );

        log.info("Password verification result: {}", passwordMatches);

        if (!passwordMatches) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password"
            );
        }

        log.info("Login successful for email: {}", email);

        return createAuthResponse(user);
    }

    private Map<String, Object> createAuthResponse(User user) {

        String role = user.getRole() == null
                ? "FAN"
                : user.getRole().toString();

        String token = jwtService.generateToken(user.getEmail(), role);

        Map<String, Object> safeUser = Map.of(
                "id", user.getId(),
                "name", user.getName(),
                "email", user.getEmail(),
                "role", role
        );

        return Map.of(
                "token", token,
                "user", safeUser
        );
    }

    public record SignupRequest(
            String email,
            String password,
            String name
    ) {}

    public record LoginRequest(
            String email,
            String password
    ) {}
}
