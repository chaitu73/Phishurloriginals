package com.phishurloriginals.service;

import com.phishurloriginals.config.JwtUtils;
import com.phishurloriginals.dto.AuthDtos.JwtResponse;
import com.phishurloriginals.dto.AuthDtos.LoginRequest;
import com.phishurloriginals.dto.AuthDtos.RegisterRequest;
import com.phishurloriginals.entity.User;
import com.phishurloriginals.repository.ScanRepository;
import com.phishurloriginals.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class AuthServiceTest {
    private UserRepository userRepository;
    private PasswordEncoder passwordEncoder;
    private AuthenticationManager authenticationManager;
    private JwtUtils jwtUtils;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        passwordEncoder = mock(PasswordEncoder.class);
        authenticationManager = mock(AuthenticationManager.class);
        jwtUtils = mock(JwtUtils.class);
        authService = new AuthService(
                userRepository,
                mock(ScanRepository.class),
                passwordEncoder,
                authenticationManager,
                jwtUtils,
                mock(AuditLogService.class)
        );
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void loginNormalizesEmailCaseForAuthenticationAndLookup() {
        User user = User.builder()
                .id(1L)
                .name("Test User")
                .email("User@Example.com")
                .passwordHash("encoded-password")
                .role("ROLE_USER")
                .isActive(true)
                .build();
        Authentication authentication = mock(Authentication.class);
        when(authenticationManager.authenticate(any(Authentication.class))).thenReturn(authentication);
        when(jwtUtils.generateJwtToken(authentication)).thenReturn("jwt-token");
        when(userRepository.findByEmailIgnoreCase("user@example.com")).thenReturn(Optional.of(user));

        JwtResponse response = authService.login(new LoginRequest("USER@EXAMPLE.COM", "CaseSensitivePassword"));

        var credentials = org.mockito.ArgumentCaptor.forClass(UsernamePasswordAuthenticationToken.class);
        verify(authenticationManager).authenticate(credentials.capture());
        assertEquals("user@example.com", credentials.getValue().getPrincipal());
        assertEquals("CaseSensitivePassword", credentials.getValue().getCredentials());
        verify(userRepository).findByEmailIgnoreCase("user@example.com");
        assertEquals("User@Example.com", response.getEmail());
    }

    @Test
    void registerStoresNormalizedEmailAndChecksDuplicatesCaseInsensitively() {
        when(userRepository.existsByEmailIgnoreCase("user@example.com")).thenReturn(false);
        when(passwordEncoder.encode("CaseSensitivePassword")).thenReturn("encoded-password");
        when(jwtUtils.generateTokenFromEmail("user@example.com")).thenReturn("jwt-token");

        authService.register(new RegisterRequest("Test User", "User@Example.com", "CaseSensitivePassword"));

        var user = org.mockito.ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(user.capture());
        assertEquals("user@example.com", user.getValue().getEmail());
        verify(userRepository).existsByEmailIgnoreCase("user@example.com");
    }
}
