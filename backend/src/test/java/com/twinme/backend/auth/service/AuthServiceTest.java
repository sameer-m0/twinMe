package com.twinme.backend.auth.service;

import com.twinme.backend.auth.domain.*;
import com.twinme.backend.auth.dto.*;
import com.twinme.backend.auth.mapper.UserMapper;
import com.twinme.backend.auth.repository.RefreshTokenRepository;
import com.twinme.backend.auth.repository.UserRepository;
import com.twinme.backend.auth.repository.VerificationTokenRepository;
import com.twinme.backend.auth.security.JwtTokenProvider;
import com.twinme.backend.common.exception.ApiException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    @Mock
    private VerificationTokenRepository verificationTokenRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtTokenProvider tokenProvider;

    @Mock
    private EmailService emailService;

    @Mock
    private UserMapper userMapper;

    @Mock
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private AuthServiceImpl authService;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(authService, "refreshTokenExpirationMs", 604800000L);
        ReflectionTestUtils.setField(authService, "emailVerificationExpirationMs", 86400000L);
        ReflectionTestUtils.setField(authService, "resetPasswordExpirationMs", 3600000L);
    }

    @Test
    void testSignupSuccess() {
        SignupRequest request = SignupRequest.builder()
                .email("new@example.com")
                .password("password123")
                .firstName("John")
                .lastName("Doe")
                .build();

        when(userRepository.existsByEmail(request.getEmail())).thenReturn(false);
        when(passwordEncoder.encode(request.getPassword())).thenReturn("encoded_password");
        
        User savedUser = User.builder()
                .email(request.getEmail())
                .passwordHash("encoded_password")
                .role(UserRole.USER)
                .isEnabled(false)
                .build();
        when(userRepository.save(any(User.class))).thenReturn(savedUser);

        authService.signup(request);

        verify(userRepository).save(any(User.class));
        verify(verificationTokenRepository).save(any(VerificationToken.class));
        verify(emailService).sendVerificationEmail(eq("new@example.com"), anyString());
    }

    @Test
    void testSignupDuplicateEmail() {
        SignupRequest request = SignupRequest.builder()
                .email("duplicate@example.com")
                .password("password123")
                .build();

        when(userRepository.existsByEmail(request.getEmail())).thenReturn(true);

        assertThrows(ApiException.class, () -> authService.signup(request));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void testVerifyEmailSuccess() {
        String tokenStr = "valid-token";
        User user = User.builder().email("user@example.com").isEnabled(false).build();
        VerificationToken token = VerificationToken.builder()
                .token(tokenStr)
                .user(user)
                .type(VerificationTokenType.EMAIL_VERIFICATION)
                .expiresAt(LocalDateTime.now().plusHours(1))
                .build();

        when(verificationTokenRepository.findByTokenAndType(tokenStr, VerificationTokenType.EMAIL_VERIFICATION))
                .thenReturn(Optional.of(token));

        authService.verifyEmail(tokenStr);

        assertTrue(user.isEnabled());
        verify(userRepository).save(user);
        verify(verificationTokenRepository).delete(token);
    }
}
