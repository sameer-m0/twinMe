package com.twinme.backend.auth.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendVerificationEmail(String email, String token) {
        String verificationUrl = "http://localhost:5173/verify-email?token=" + token;
        String subject = "Verify your TwinMe account";
        String body = "Please click the link below to verify your email address:\n" + verificationUrl;

        sendEmail(email, subject, body);
    }

    public void sendPasswordResetEmail(String email, String token) {
        String resetUrl = "http://localhost:5173/reset-password?token=" + token;
        String subject = "Reset your TwinMe password";
        String body = "Please click the link below to reset your password:\n" + resetUrl;

        sendEmail(email, subject, body);
    }

    private void sendEmail(String to, String subject, String text) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(text);
            mailSender.send(message);
            log.info("Email sent successfully to {}", to);
        } catch (Exception e) {
            log.error("Failed to send email to {}. Error: {}. Logging email content instead:\nSubject: {}\nBody: {}", 
                    to, e.getMessage(), subject, text);
        }
    }
}
