package com.socioconnect.user;

import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;

    @Column(nullable = false, unique = true, length = 190)
    private String email;

    @Column(length = 30)
    private String phone;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    private Integer age;

    @Column(length = 30)
    private String gender;

    @Column(length = 120)
    private String city;

    private Double latitude;

    private Double longitude;

    @Column(length = 500)
    private String bio;

    @Column(name = "profile_image_url", length = 1000)
    private String profileImageUrl;

    @Column(name = "profile_image_public_id", length = 255)
    private String profileImagePublicId;

    @Column(nullable = false)
    private Boolean verified = false;

    @Column(name = "face_verified", nullable = false)
    private Boolean faceVerified = false;

    @Column(name = "face_verified_at")
    private LocalDateTime faceVerifiedAt;

    @Column(name = "biometric_consent_at")
    private LocalDateTime biometricConsentAt;

    @Column(name = "profile_completed", nullable = false)
    private Boolean profileCompleted = false;

    @Column(name = "trust_score", nullable = false)
    private Double trustScore = 50.0;

    @Column(name = "average_rating", nullable = false)
    private Double averageRating = 0.0;

    @Column(name = "review_count", nullable = false)
    private Integer reviewCount = 0;

    @Column(name = "completed_meetups_count", nullable = false)
    private Integer completedMeetupsCount = 0;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
            name = "user_interests",
            joinColumns = @JoinColumn(name = "user_id")
    )
    @Column(name = "interest", nullable = false, length = 100)
    private Set<String> interests = new HashSet<>();

    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    public User() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public String getProfileImageUrl() {
        return profileImageUrl;
    }

    public void setProfileImageUrl(String profileImageUrl) {
        this.profileImageUrl = profileImageUrl;
    }

    public String getProfileImagePublicId() {
        return profileImagePublicId;
    }

    public void setProfileImagePublicId(String profileImagePublicId) {
        if (profileImagePublicId == null || profileImagePublicId.isBlank()) {
            this.profileImagePublicId = null;
        } else {
            this.profileImagePublicId = profileImagePublicId.trim();
        }
    }

    public Boolean getVerified() {
        return verified;
    }

    public void setVerified(Boolean verified) {
        this.verified = verified;
    }

    public Boolean getFaceVerified() {
        return faceVerified;
    }

    public void setFaceVerified(Boolean faceVerified) {
        this.faceVerified = faceVerified;
    }

    public LocalDateTime getFaceVerifiedAt() {
        return faceVerifiedAt;
    }

    public void setFaceVerifiedAt(LocalDateTime faceVerifiedAt) {
        this.faceVerifiedAt = faceVerifiedAt;
    }

    public LocalDateTime getBiometricConsentAt() {
        return biometricConsentAt;
    }

    public void setBiometricConsentAt(LocalDateTime biometricConsentAt) {
        this.biometricConsentAt = biometricConsentAt;
    }

    public Boolean getProfileCompleted() {
        return profileCompleted;
    }

    public void setProfileCompleted(Boolean profileCompleted) {
        this.profileCompleted = profileCompleted;
    }

    public Double getTrustScore() {
        return trustScore;
    }

    public void setTrustScore(Double trustScore) {
        this.trustScore = trustScore;
    }

    public Double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(Double averageRating) {
        this.averageRating = averageRating;
    }

    public Integer getReviewCount() {
        return reviewCount;
    }

    public void setReviewCount(Integer reviewCount) {
        this.reviewCount = reviewCount;
    }

    public Integer getCompletedMeetupsCount() {
        return completedMeetupsCount;
    }

    public void setCompletedMeetupsCount(Integer completedMeetupsCount) {
        this.completedMeetupsCount = completedMeetupsCount;
    }

    /**
     * Backend-computed New User eligibility:
     * Shown for the first 14 days after registration unless the user has already
     * earned at least 3 reviews or completed 2 verified meetups.
     */
    @Transient
    public boolean isNewUser() {
        int reviews = reviewCount != null ? reviewCount : 0;
        int meetups = completedMeetupsCount != null ? completedMeetupsCount : 0;
        if (reviews >= 3 || meetups >= 2) {
            return false;
        }
        if (createdAt == null) {
            return true;
        }
        return createdAt.isAfter(LocalDateTime.now().minusDays(14));
    }

    public Set<String> getInterests() {
        return interests;
    }

    public void setInterests(Set<String> interests) {
        this.interests = interests == null
                ? new HashSet<>()
                : new HashSet<>(interests);
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}