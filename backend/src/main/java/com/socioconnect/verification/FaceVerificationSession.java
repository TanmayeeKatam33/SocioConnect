
package com.socioconnect.verification;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "face_verification_sessions")
public class FaceVerificationSession {

    public enum Status {
        PENDING,
        VERIFIED,
        FAILED,
        CONSUMED
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "session_token", nullable = false, unique = true, length = 64)
    private String sessionToken;

    @Column(name = "photo_filename", nullable = false)
    private String photoFilename;

    @Column(name = "photo_url", nullable = false, length = 1000)
    private String photoUrl;

    @Column(name = "photo_public_id", length = 255)
    private String photoPublicId;

    @Column(name = "liveness_challenge", nullable = false, length = 50)
    private String livenessChallenge;

    @Column(name = "liveness_passed", nullable = false)
    private Boolean livenessPassed = false;

    @Column(name = "face_matched", nullable = false)
    private Boolean faceMatched = false;

    @Column(name = "similarity_score")
    private Double similarityScore;

    @Column(name = "consent_given", nullable = false)
    private Boolean consentGiven = false;

    @Column(name = "consent_at")
    private LocalDateTime consentAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status status = Status.PENDING;

    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    @Column(name = "verified_at")
    private LocalDateTime verifiedAt;

    @Column(name = "consumed_by_user_id")
    private Long consumedByUserId;

    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public FaceVerificationSession() {
    }

    public Long getId() {
        return id;
    }

    public String getSessionToken() {
        return sessionToken;
    }

    public void setSessionToken(String sessionToken) {
        this.sessionToken = sessionToken;
    }

    public String getPhotoFilename() {
        return photoFilename;
    }

    public void setPhotoFilename(String photoFilename) {
        this.photoFilename = photoFilename;
    }

    public String getPhotoUrl() {
        return photoUrl;
    }

    public void setPhotoUrl(String photoUrl) {
        this.photoUrl = photoUrl;
    }

    public String getPhotoPublicId() {
        return photoPublicId;
    }

    public void setPhotoPublicId(String photoPublicId) {
        this.photoPublicId = photoPublicId;
    }

    public String getLivenessChallenge() {
        return livenessChallenge;
    }

    public void setLivenessChallenge(String livenessChallenge) {
        this.livenessChallenge = livenessChallenge;
    }

    public Boolean getLivenessPassed() {
        return livenessPassed;
    }

    public void setLivenessPassed(Boolean livenessPassed) {
        this.livenessPassed = livenessPassed;
    }

    public Boolean getFaceMatched() {
        return faceMatched;
    }

    public void setFaceMatched(Boolean faceMatched) {
        this.faceMatched = faceMatched;
    }

    public Double getSimilarityScore() {
        return similarityScore;
    }

    public void setSimilarityScore(Double similarityScore) {
        this.similarityScore = similarityScore;
    }

    public Boolean getConsentGiven() {
        return consentGiven;
    }

    public void setConsentGiven(Boolean consentGiven) {
        this.consentGiven = consentGiven;
    }

    public LocalDateTime getConsentAt() {
        return consentAt;
    }

    public void setConsentAt(LocalDateTime consentAt) {
        this.consentAt = consentAt;
    }

    public Status getStatus() {
        return status;
    }

    public void setStatus(Status status) {
        this.status = status;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

    public LocalDateTime getVerifiedAt() {
        return verifiedAt;
    }

    public void setVerifiedAt(LocalDateTime verifiedAt) {
        this.verifiedAt = verifiedAt;
    }

    public Long getConsumedByUserId() {
        return consumedByUserId;
    }

    public void setConsumedByUserId(Long consumedByUserId) {
        this.consumedByUserId = consumedByUserId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
