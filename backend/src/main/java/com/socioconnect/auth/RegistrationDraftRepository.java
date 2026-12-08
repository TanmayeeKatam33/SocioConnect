package com.socioconnect.auth;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface RegistrationDraftRepository extends JpaRepository<RegistrationDraft, Long> {

    Optional<RegistrationDraft> findByEmail(String email);

    Optional<RegistrationDraft> findByRegistrationTokenHash(String registrationTokenHash);

    Optional<RegistrationDraft> findByVerificationSessionToken(String verificationSessionToken);

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);

    long deleteAllByExpiresAtBefore(LocalDateTime cutoff);
}
