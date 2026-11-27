package com.phishurloriginals;

import com.phishurloriginals.entity.PasswordResetToken;
import com.phishurloriginals.entity.User;
import com.phishurloriginals.repository.PasswordResetTokenRepository;
import com.phishurloriginals.repository.UserRepository;
import com.phishurloriginals.service.PasswordResetService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class PasswordResetServiceTest {
    private UserRepository userRepository;
    private PasswordResetTokenRepository tokenRepository;
    private PasswordEncoder passwordEncoder;
    private JavaMailSender mailSender;
    private PasswordResetService service;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        tokenRepository = mock(PasswordResetTokenRepository.class);
        passwordEncoder = mock(PasswordEncoder.class);
        mailSender = mock(JavaMailSender.class);
        ObjectProvider<JavaMailSender> mailSenderProvider = mock(ObjectProvider.class);
        when(mailSenderProvider.getIfAvailable()).thenReturn(mailSender);
        service = new PasswordResetService(userRepository, tokenRepository, passwordEncoder, mailSenderProvider);
        ReflectionTestUtils.setField(service, "fromAddress", "security@example.com");
        ReflectionTestUtils.setField(service, "frontendBaseUrl", "http://localhost:5173");
    }

    @Test
    void unknownEmailDoesNotSendEmailOrRevealWhetherAccountExists() {
        when(userRepository.findByEmailIgnoreCase("unknown@example.com")).thenReturn(Optional.empty());

        assertDoesNotThrow(() -> service.requestPasswordReset("  UNKNOWN@example.com "));

        verify(mailSender, never()).send(any(SimpleMailMessage.class));
        verify(tokenRepository, never()).save(any(PasswordResetToken.class));
    }

    @Test
    void resetEmailContainsRawTokenButOnlyHashIsPersisted() {
        User user = User.builder()
                .id(12L)
                .name("Test User")
                .email("user@example.com")
                .passwordHash("old-hash")
                .role("ROLE_USER")
                .isActive(true)
                .build();
        when(userRepository.findByEmailIgnoreCase("user@example.com")).thenReturn(Optional.of(user));

        service.requestPasswordReset("user@example.com");

        var tokenCaptor = org.mockito.ArgumentCaptor.forClass(PasswordResetToken.class);
        var messageCaptor = org.mockito.ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(tokenRepository).save(tokenCaptor.capture());
        verify(mailSender).send(messageCaptor.capture());

        String tokenHash = tokenCaptor.getValue().getTokenHash();
        assertEquals(64, tokenHash.length());
        assertTrue(tokenCaptor.getValue().getExpiresAt().isAfter(LocalDateTime.now()));

        Matcher tokenFromEmail = Pattern.compile("token=([A-Za-z0-9_-]+)")
                .matcher(messageCaptor.getValue().getText());
        assertTrue(tokenFromEmail.find());
        assertNotEquals(tokenFromEmail.group(1), tokenHash);
        assertFalse(tokenFromEmail.group(1).isEmpty());
    }

    @Test
    void expiredTokenIsRejectedWithoutChangingPassword() {
        User user = User.builder()
                .id(12L)
                .name("Test User")
                .email("user@example.com")
                .passwordHash("old-hash")
                .role("ROLE_USER")
                .isActive(true)
                .build();
        PasswordResetToken expiredToken = new PasswordResetToken(
                user,
                "stored-token-hash",
                LocalDateTime.now().minusSeconds(1)
        );
        when(tokenRepository.findByTokenHashForUpdate(anyString())).thenReturn(Optional.of(expiredToken));

        assertThrows(ResponseStatusException.class, () -> service.resetPassword("expired-token", "new-password"));

        verify(passwordEncoder, never()).encode(anyString());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void successfulResetChangesPasswordAndInvalidatesAllUserTokens() {
        User user = User.builder()
                .id(12L)
                .name("Test User")
                .email("user@example.com")
                .passwordHash("old-hash")
                .role("ROLE_USER")
                .isActive(true)
                .build();
        PasswordResetToken validToken = new PasswordResetToken(
                user,
                "stored-token-hash",
                LocalDateTime.now().plusMinutes(10)
        );
        when(tokenRepository.findByTokenHashForUpdate(anyString())).thenReturn(Optional.of(validToken));
        when(passwordEncoder.encode("new-password")).thenReturn("encoded-new-password");

        service.resetPassword("valid-token", "new-password");

        assertEquals("encoded-new-password", user.getPasswordHash());
        verify(userRepository).save(user);
        verify(tokenRepository).deleteAllByUser_Id(user.getId());
    }
}
