package com.phishurloriginals.service;

import com.phishurloriginals.config.JwtUtils;
import com.phishurloriginals.dto.AuthDtos.*;
import com.phishurloriginals.entity.User;
import com.phishurloriginals.repository.UserRepository;
import com.phishurloriginals.repository.ScanRepository;
import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.json.gson.GsonFactory;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.Collections;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final ScanRepository scanRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final AuditLogService auditLogService;

    @Value("${phishurloriginals.auth.google.client-id:}")
    private String googleClientId;

    private GoogleIdTokenVerifier googleIdTokenVerifier;

    @PostConstruct
    public void initDefaultAdmin() {
        if (!userRepository.existsByEmail("admin@phishurloriginals.ai")) {
            User admin = User.builder()
                    .name("phishurloriginals Security Administrator")
                    .email("admin@phishurloriginals.ai")
                    .passwordHash(passwordEncoder.encode("Admin@123456"))
                    .role("ROLE_ADMIN")
                    .isActive(true)
                    .build();
            userRepository.save(admin);
            auditLogService.logAction("SYSTEM_INIT", "Seeded default security administrator account (admin@phishurloriginals.ai)", "SYSTEM", "127.0.0.1");
        }
    }

    @PostConstruct
    public void initGoogleVerifier() {
        if (googleClientId.isBlank()) return;

        try {
            googleIdTokenVerifier = new GoogleIdTokenVerifier.Builder(
                    GoogleNetHttpTransport.newTrustedTransport(),
                    GsonFactory.getDefaultInstance()
            ).setAudience(Collections.singletonList(googleClientId)).build();
        } catch (GeneralSecurityException | IOException e) {
            throw new IllegalStateException("Could not initialize Google credential verification", e);
        }
    }

    @Transactional
    public JwtResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.getEmail());
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("Email address is already registered: " + email);
        }

        User user = User.builder()
                .name(request.getName())
                .email(email)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role("ROLE_USER")
                .isActive(true)
                .build();

        userRepository.save(user);
        auditLogService.logAction("USER_REGISTER", "New user registered: " + user.getEmail(), user.getEmail(), "127.0.0.1");

        String token = jwtUtils.generateTokenFromEmail(email);
        return JwtResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }

    public JwtResponse login(LoginRequest request) {
        String email = normalizeEmail(request.getEmail());
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        auditLogService.logAction("USER_LOGIN", "Successful login for user: " + user.getEmail(), user.getEmail(), "127.0.0.1");

        return JwtResponse.builder()
                .token(jwt)
                .tokenType("Bearer")
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }

    private static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    @Transactional
    public JwtResponse loginWithGoogle(GoogleLoginRequest request) {
        if (googleIdTokenVerifier == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Google sign-in is not configured");
        }

        final GoogleIdToken googleIdToken;
        try {
            googleIdToken = googleIdTokenVerifier.verify(request.getCredential());
        } catch (GeneralSecurityException | IOException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Unable to verify Google credentials", e);
        }

        if (googleIdToken == null || !Boolean.TRUE.equals(googleIdToken.getPayload().getEmailVerified())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid or unverified Google account");
        }

        GoogleIdToken.Payload payload = googleIdToken.getPayload();
        String email = payload.getEmail();
        Object nameClaim = payload.get("name");
        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google account has no email address");
        }

        email = email.trim().toLowerCase(Locale.ROOT);
        int atIndex = email.indexOf('@');
        String name = nameClaim instanceof String value && !value.isBlank()
                ? value.trim()
                : email.substring(0, atIndex > 0 ? atIndex : email.length());

        User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
        if (user == null) {
            user = userRepository.save(User.builder()
                    .name(name)
                    .email(email)
                    .passwordHash(passwordEncoder.encode(UUID.randomUUID().toString()))
                    .role("ROLE_USER")
                    .isActive(true)
                    .build());
            auditLogService.logAction("USER_REGISTER", "New Google user registered: " + email, email, "127.0.0.1");
        } else if (!user.getIsActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This account is inactive");
        } else {
            auditLogService.logAction("USER_LOGIN", "Successful Google login for user: " + email, email, "127.0.0.1");
        }

        return JwtResponse.builder()
                .token(jwtUtils.generateTokenFromEmail(user.getEmail()))
                .tokenType("Bearer")
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }

    public UserDto getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        long scanCount = scanRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).size();

        return UserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .isActive(user.getIsActive())
                .createdAt(user.getCreatedAt().toString())
                .totalScans(scanCount)
                .build();
    }
}
