package com.twinme.backend.auth.repository;

import com.twinme.backend.auth.domain.User;
import com.twinme.backend.auth.domain.VerificationToken;
import com.twinme.backend.auth.domain.VerificationTokenType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface VerificationTokenRepository extends JpaRepository<VerificationToken, UUID> {
    Optional<VerificationToken> findByTokenAndType(String token, VerificationTokenType type);
    void deleteByUserAndType(User user, VerificationTokenType type);
}
