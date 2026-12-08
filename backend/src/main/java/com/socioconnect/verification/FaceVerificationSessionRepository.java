package com.socioconnect.verification;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FaceVerificationSessionRepository extends JpaRepository<FaceVerificationSession, Long> {
    Optional<FaceVerificationSession> findBySessionToken(String sessionToken);
}
