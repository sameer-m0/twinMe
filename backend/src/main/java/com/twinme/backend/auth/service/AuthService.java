package com.twinme.backend.auth.service;

import com.twinme.backend.auth.dto.*;

public interface AuthService {
    void signup(SignupRequest signupRequest);
    AuthResponse login(LoginRequest loginRequest);
    AuthResponse refresh(TokenRefreshRequest refreshRequest);
    void logout(String token);
    void verifyEmail(String token);
    void requestPasswordReset(ForgotPasswordRequest forgotRequest);
    void resetPassword(PasswordResetRequest resetRequest);
}
