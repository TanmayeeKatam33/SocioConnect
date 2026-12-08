package com.socioconnect.user;

import com.socioconnect.exception.BadRequestException;
import com.socioconnect.exception.ForbiddenException;
import com.socioconnect.safety.UserBlockRepository;
import com.socioconnect.verification.FaceVerificationService;
import com.socioconnect.verification.FaceVerificationSession;
import com.socioconnect.verification.FileStorageService;
import com.socioconnect.verification.ProfilePhotoStorage;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final ProfilePhotoStorage profilePhotoStorage;
    private final UserBlockRepository userBlockRepository;
    private final FaceVerificationService faceVerificationService;

    public UserService(
            UserRepository userRepository,
            ProfilePhotoStorage profilePhotoStorage,
            UserBlockRepository userBlockRepository,
            FaceVerificationService faceVerificationService
    ) {
        this.userRepository = userRepository;
        this.profilePhotoStorage = profilePhotoStorage;
        this.userBlockRepository = userBlockRepository;
        this.faceVerificationService = faceVerificationService;
    }

    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found with id: " + id)
                );
    }

    public User getByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found with email: " + email)
                );
    }

    public UserDtos.UserResponse getMyProfile(String email) {
        User user = getByEmail(email);
        return UserDtos.toUserResponse(user);
    }

    public UserDtos.PublicProfileResponse getPublicProfile(Long userId) {
        User target = getById(userId);
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && auth.getName() != null) {
            userRepository.findByEmail(auth.getName()).ifPresent(viewer -> {
                if (!viewer.getId().equals(target.getId())
                        && userBlockRepository.isBlockedEitherDirection(viewer.getId(), target.getId())) {
                    throw new ForbiddenException("This profile is unavailable.");
                }
            });
        }
        return UserDtos.toPublicProfileResponse(target);
    }

    @Transactional
    public UserDtos.UserResponse updateProfile(
            String email,
            UserDtos.ProfileUpdateRequest request
    ) {

        User user = getByEmail(email);

        if (request.profileImageUrl() != null) {
            String incomingUrl = request.profileImageUrl().trim();
            String currentUrl = user.getProfileImageUrl() == null ? "" : user.getProfileImageUrl().trim();
            if (!incomingUrl.equals(currentUrl)) {
                throw new BadRequestException(
                        "Profile photo cannot be changed through profile settings. Please use the profile photo verification flow."
                );
            }
        }

        if (request.fullName() != null && !request.fullName().isBlank()) {
            user.setFullName(request.fullName().trim());
        }

        if (request.phone() != null) {
            user.setPhone(request.phone().trim());
        }

        if (request.age() != null) {
            if (request.age() < 18 || request.age() > 120) {
                throw new IllegalArgumentException(
                        "Age must be between 18 and 120"
                );
            }

            user.setAge(request.age());
        }

        if (request.gender() != null) {
            user.setGender(request.gender().trim());
        }

        if (request.city() != null) {
            user.setCity(request.city().trim());
        }

        if (request.latitude() != null) {
            if (request.latitude() < -90 || request.latitude() > 90) {
                throw new IllegalArgumentException("Invalid latitude");
            }

            user.setLatitude(request.latitude());
        }

        if (request.longitude() != null) {
            if (request.longitude() < -180 || request.longitude() > 180) {
                throw new IllegalArgumentException("Invalid longitude");
            }

            user.setLongitude(request.longitude());
        }

        if (request.bio() != null) {
            user.setBio(request.bio().trim());
        }

        if (request.interests() != null) {
            user.setInterests(request.interests());
        }

        boolean profileComplete =
                user.getAge() != null
                        && user.getGender() != null
                        && !user.getGender().isBlank()
                        && user.getCity() != null
                        && !user.getCity().isBlank()
                        && user.getLatitude() != null
                        && user.getLongitude() != null
                        && user.getBio() != null
                        && !user.getBio().isBlank()
                        && user.getProfileImageUrl() != null
                        && !user.getProfileImageUrl().isBlank()
                        && user.getInterests() != null
                        && !user.getInterests().isEmpty();

        user.setProfileCompleted(profileComplete);

        User savedUser = userRepository.save(user);

        return UserDtos.toUserResponse(savedUser);
    }

    @Transactional
    public UserDtos.UserResponse updateProfilePhoto(String email, MultipartFile photo) {
        return updateProfilePhoto(email, photo, null);
    }

    @Transactional
    public UserDtos.UserResponse updateProfilePhoto(
            String email,
            MultipartFile photo,
            String verificationSessionToken
    ) {
        User user = getByEmail(email);

        if (verificationSessionToken != null && !verificationSessionToken.isBlank()) {
            FaceVerificationSession session =
                    faceVerificationService.consumeSessionForUser(verificationSessionToken, user);

            // Any profile photo change invalidates previous face verification first
            user.setFaceVerified(false);
            user.setFaceVerifiedAt(null);
            user.setBiometricConsentAt(session.getConsentAt());

            if (faceVerificationService.isSessionServerVerified(session)) {
                user.setFaceVerified(true);
                user.setFaceVerifiedAt(
                        session.getVerifiedAt() != null ? session.getVerifiedAt() : LocalDateTime.now()
                );
            }

            return saveReplacedPhoto(user, session.getPhotoUrl(), session.getPhotoPublicId());
        }

        if (Boolean.TRUE.equals(user.getFaceVerified())) {
            throw new BadRequestException(
                    "Your profile photo is currently face-verified and cannot be replaced without completing face re-verification."
            );
        }

        FileStorageService.StoredPhoto stored = profilePhotoStorage.storeProfilePhoto(photo);
        user.setFaceVerified(false);
        user.setFaceVerifiedAt(null);
        return saveReplacedPhoto(user, stored.url(), stored.publicId());
    }

    private UserDtos.UserResponse saveReplacedPhoto(User user, String photoUrl, String publicId) {
        String previousPublicId = user.getProfileImagePublicId();
        user.setProfileImageUrl(photoUrl);
        user.setProfileImagePublicId(publicId);
        User savedUser = userRepository.save(user);
        String retainedPublicId = savedUser.getProfileImagePublicId();
        Runnable cleanup = () -> profilePhotoStorage.deleteReplacedCloudinaryAsset(previousPublicId, retainedPublicId);
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    cleanup.run();
                }
            });
        } else {
            cleanup.run();
        }
        return UserDtos.toUserResponse(savedUser);
    }
}
