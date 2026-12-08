
package com.socioconnect.auth;

import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;
import com.socioconnect.verification.FaceVerificationService;
import com.socioconnect.verification.FaceVerificationSession;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Locale;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailVerificationService emailVerificationService;
    private final FaceVerificationService faceVerificationService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            EmailVerificationService emailVerificationService,
            FaceVerificationService faceVerificationService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailVerificationService = emailVerificationService;
        this.faceVerificationService = faceVerificationService;
    }

    @Transactional
    public AuthDtos.MessageResponse register(
            AuthDtos.RegisterRequest request) {

        if (request.fullName() == null || request.fullName().isBlank()) {
            throw new IllegalArgumentException("Full name is required");
        }

        if (request.email() == null || request.email().isBlank()) {
            throw new IllegalArgumentException("Email is required");
        }

        if (request.password() == null || request.password().length() < 6) {
            throw new IllegalArgumentException(
                    "Password must contain at least 6 characters");
        }

        String email = request.email().trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists");
        }

        if (request.phone() != null && !request.phone().isBlank()
                && userRepository.existsByPhone(request.phone().trim())) {
            throw new IllegalArgumentException(
                    "An account with this phone number already exists");
        }

        User user = new User();

        user.setFullName(request.fullName().trim());
        user.setEmail(email);

        if (request.phone() != null && !request.phone().isBlank()) {
            user.setPhone(request.phone().trim());
        }

        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setVerified(false);
        user.setProfileCompleted(false);
        user.setTrustScore(50.0);
        user.setAverageRating(0.0);
        user.setReviewCount(0);

        // Enforce mandatory profile photo + face verification before creating user
        if (request.verificationSessionToken() == null || request.verificationSessionToken().isBlank()) {
            throw new IllegalArgumentException(
                    "Mandatory profile photo and live face verification must be completed before registering.");
        }

        User savedUser = userRepository.save(user);
        FaceVerificationSession session =
                faceVerificationService.consumeSessionForUser(request.verificationSessionToken(), savedUser);

        boolean serverVerified = faceVerificationService.isSessionServerVerified(session);
        savedUser.setProfileImageUrl(session.getPhotoUrl());
        savedUser.setProfileImagePublicId(session.getPhotoPublicId());
        savedUser.setFaceVerified(serverVerified);
        savedUser.setFaceVerifiedAt(
                serverVerified
                        ? (session.getVerifiedAt() != null ? session.getVerifiedAt() : LocalDateTime.now())
                        : null
        );
        savedUser.setBiometricConsentAt(session.getConsentAt());
        savedUser = userRepository.save(savedUser);

        emailVerificationService.sendVerificationOtp(savedUser);

        return new AuthDtos.MessageResponse(
                "Registration successful! Please check your email for the verification OTP.");
    }

    public AuthDtos.AuthResponse login(
            AuthDtos.LoginRequest request) {

        if (request.email() == null || request.email().isBlank()
                || request.password() == null || request.password().isBlank()) {
            throw new IllegalArgumentException(
                    "Email and password are required");
        }

        String email = request.email().trim().toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid email or password"));

        if (!passwordEncoder.matches(
                request.password(), user.getPasswordHash())) {
            throw new IllegalArgumentException(
                    "Invalid email or password");
        }

        if (!Boolean.TRUE.equals(user.getVerified())) {
            throw new IllegalArgumentException(
                    "Please verify your email before logging in.");
        }

        String token = jwtService.generateToken(user.getEmail());

        return new AuthDtos.AuthResponse(
                token,
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getProfileCompleted());
    }
}
