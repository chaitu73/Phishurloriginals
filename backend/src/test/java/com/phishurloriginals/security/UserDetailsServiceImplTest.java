package com.phishurloriginals.security;

import com.phishurloriginals.entity.User;
import com.phishurloriginals.repository.UserRepository;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

class UserDetailsServiceImplTest {

    @Test
    void loadsUserByEmailIgnoringCaseAndSurroundingWhitespace() {
        UserRepository userRepository = mock(UserRepository.class);
        User user = User.builder()
                .id(1L)
                .name("Test User")
                .email("User@Example.com")
                .passwordHash("encoded-password")
                .role("ROLE_USER")
                .isActive(true)
                .build();
        when(userRepository.findByEmailIgnoreCase("USER@EXAMPLE.COM")).thenReturn(Optional.of(user));

        UserDetailsServiceImpl userDetailsService = new UserDetailsServiceImpl(userRepository);
        var userDetails = userDetailsService.loadUserByUsername(" USER@EXAMPLE.COM ");

        verify(userRepository).findByEmailIgnoreCase("USER@EXAMPLE.COM");
        assertEquals("User@Example.com", userDetails.getUsername());
    }
}
