package com.twinme.backend.auth.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    private JwtTokenProvider jwtTokenProvider;
    
    // A standard Base64-encoded 256-bit test secret
    private final String secret = "9a4f2c8d3b7a1e5f8c3d2b1a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e";
    private final long expirationMs = 60000; // 1 minute

    @BeforeEach
    void setUp() {
        jwtTokenProvider = new JwtTokenProvider(secret, expirationMs);
    }

    @Test
    void testGenerateAndValidateToken() {
        String email = "test@example.com";
        String token = jwtTokenProvider.generateAccessToken(email);
        
        assertNotNull(token);
        assertTrue(jwtTokenProvider.validateToken(token));
        assertEquals(email, jwtTokenProvider.getUsernameFromJwt(token));
    }

    @Test
    void testInvalidToken() {
        String invalidToken = "invalid.token.signature";
        assertFalse(jwtTokenProvider.validateToken(invalidToken));
    }

    @Test
    void testExpiredToken() throws InterruptedException {
        // Set short expiration
        JwtTokenProvider shortLivedProvider = new JwtTokenProvider(secret, 1); // 1 ms
        String token = shortLivedProvider.generateAccessToken("expired@example.com");
        
        // Wait for token expiration
        Thread.sleep(10);
        
        assertFalse(shortLivedProvider.validateToken(token));
    }
}
