package com.twinme.backend.auth.service;

import com.twinme.backend.auth.domain.*;
import com.twinme.backend.auth.dto.*;
import com.twinme.backend.auth.mapper.UserMapper;
import com.twinme.backend.auth.repository.RefreshTokenRepository;
import com.twinme.backend.auth.repository.UserRepository;
import com.twinme.backend.auth.repository.VerificationTokenRepository;
import com.twinme.backend.auth.security.JwtTokenProvider;
import com.twinme.backend.common.exception.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final VerificationTokenRepository verificationTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final EmailService emailService;
    private final UserMapper userMapper;
    private final AuthenticationManager authenticationManager;

    @Value("${app.security.jwt.refresh-token-expiration-ms}")
    private long refreshTokenExpirationMs;

    @Value("${app.security.verification.email-expiration-ms}")
    private long emailVerificationExpirationMs;

    @Value("${app.security.verification.reset-password-expiration-ms}")
    private long resetPasswordExpirationMs;

    @Override
    @Transactional
    public void signup(SignupRequest signupRequest) {
        if (userRepository.existsByEmail(signupRequest.getEmail())) {
            throw new ApiException("Email is already registered", HttpStatus.BAD_REQUEST);
        }

        User user = User.builder()
                .email(signupRequest.getEmail())
                .passwordHash(passwordEncoder.encode(signupRequest.getPassword()))
                .firstName(signupRequest.getFirstName())
                .lastName(signupRequest.getLastName())
                .role(UserRole.USER)
                .isEnabled(false) // Needs email verification
                .build();

        User savedUser = userRepository.save(user);

        // Generate verification token
        String token = UUID.randomUUID().toString();
        VerificationToken verificationToken = VerificationToken.builder()
                .user(savedUser)
                .token(token)
                .type(VerificationTokenType.EMAIL_VERIFICATION)
                .expiresAt(LocalDateTime.now().plusNanos(emailVerificationExpirationMs * 1_000_000))
                .build();

        verificationTokenRepository.save(verificationToken);

        // Dispatch verification mail
        emailService.sendVerificationEmail(savedUser.getEmail(), token);
    }

    @Override
    @Transactional
    public AuthResponse login(LoginRequest loginRequest) {
        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new ApiException("Invalid email or password", HttpStatus.UNAUTHORIZED));

        if (!user.isEnabled()) {
            throw new ApiException("Please verify your email address to log in", HttpStatus.FORBIDDEN);
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
        );

        String accessToken = tokenProvider.generateAccessToken(authentication);
        String refreshTokenStr = generateRefreshToken(user);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshTokenStr)
                .user(userMapper.userToUserProfileDto(user))
                .build();
    }

    @Override
    @Transactional
    public AuthResponse refresh(TokenRefreshRequest refreshRequest) {
        String tokenStr = refreshRequest.getRefreshToken();
        RefreshToken refreshToken = refreshTokenRepository.findByToken(tokenStr)
                .orElseThrow(() -> new ApiException("Invalid refresh token", HttpStatus.UNAUTHORIZED));

        if (refreshToken.isRevoked() || refreshToken.isExpired()) {
            // Potential security breach/replay attack, revoke all user tokens for safety
            refreshTokenRepository.revokeAllUserTokens(refreshToken.getUser());
            throw new ApiException("Refresh token is expired or has been revoked", HttpStatus.UNAUTHORIZED);
        }

        // Revoke the old refresh token (Refresh Token Rotation - RTR)
        refreshToken.setRevoked(true);
        refreshTokenRepository.save(refreshToken);

        User user = refreshToken.getUser();
        String newAccessToken = tokenProvider.generateAccessToken(user.getEmail());
        String newRefreshToken = generateRefreshToken(user);

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken)
                .user(userMapper.userToUserProfileDto(user))
                .build();
    }

    @Override
    @Transactional
    public void logout(String token) {
        refreshTokenRepository.findByToken(token).ifPresent(refreshToken -> {
            refreshToken.setRevoked(true);
            refreshTokenRepository.save(refreshToken);
        });
    }

    @Override
    @Transactional
    public void verifyEmail(String token) {
        VerificationToken verificationToken = verificationTokenRepository.findByTokenAndType(token, VerificationTokenType.EMAIL_VERIFICATION)
                .orElseThrow(() -> new ApiException("Invalid verification token", HttpStatus.BAD_REQUEST));

        if (verificationToken.isExpired()) {
            verificationTokenRepository.delete(verificationToken);
            throw new ApiException("Verification token has expired. Please sign up again.", HttpStatus.BAD_REQUEST);
        }

        User user = verificationToken.getUser();
        user.setEnabled(true);
        userRepository.save(user);

        verificationTokenRepository.delete(verificationToken);
    }

    @Override
    @Transactional
    public void requestPasswordReset(ForgotPasswordRequest forgotRequest) {
        User user = userRepository.findByEmail(forgotRequest.getEmail())
                .orElse(null); // Don't throw to avoid user enumeration attacks

        if (user != null) {
            // Delete any existing reset tokens
            verificationTokenRepository.deleteByUserAndType(user, VerificationTokenType.PASSWORD_RESET);

            String token = UUID.randomUUID().toString();
            VerificationToken resetToken = VerificationToken.builder()
                    .user(user)
                    .token(token)
                    .type(VerificationTokenType.PASSWORD_RESET)
                    .expiresAt(LocalDateTime.now().plusNanos(resetPasswordExpirationMs * 1_000_000))
                    .build();

            verificationTokenRepository.save(resetToken);
            emailService.sendPasswordResetEmail(user.getEmail(), token);
        }
    }

    @Override
    @Transactional
    public void resetPassword(PasswordResetRequest resetRequest) {
        VerificationToken resetToken = verificationTokenRepository.findByTokenAndType(resetRequest.getToken(), VerificationTokenType.PASSWORD_RESET)
                .orElseThrow(() -> new ApiException("Invalid or expired password reset token", HttpStatus.BAD_REQUEST));

        if (resetToken.isExpired()) {
            verificationTokenRepository.delete(resetToken);
            throw new ApiException("Password reset token has expired", HttpStatus.BAD_REQUEST);
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(resetRequest.getNewPassword()));
        userRepository.save(user);

        verificationTokenRepository.delete(resetToken);
    }

    private String generateRefreshToken(User user) {
        String tokenStr = UUID.randomUUID().toString();
        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(tokenStr)
                .revoked(false)
                .expiresAt(LocalDateTime.now().plusNanos(refreshTokenExpirationMs * 1_000_000))
                .build();
        refreshTokenRepository.save(refreshToken);
        return tokenStr;
    }
}
