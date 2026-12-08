package com.socioconnect.auth;

import com.socioconnect.user.UserRepository;
import com.socioconnect.user.User;
import java.util.Set;
import com.socioconnect.verification.FaceVerificationSession;
import com.socioconnect.verification.FaceVerificationSessionRepository;
import com.socioconnect.verification.FaceVerificationService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Locale;

@Service
public class RegistrationDraftService {

    private static final int OTP_LENGTH = 6;
    private static final int OTP_VALIDITY_MINUTES = 5;
    private static final int RESEND_COOLDOWN_SECONDS = 60;
    private static final int MAX_OTP_ATTEMPTS = 5;
    private static final int DRAFT_VALIDITY_HOURS = 24;

    private final RegistrationDraftRepository draftRepository;
    private final UserRepository userRepository;
    private final FaceVerificationSessionRepository faceSessionRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final FaceVerificationService faceVerificationService;
    private final JwtService jwtService;
    private final SecureRandom secureRandom = new SecureRandom();

    public RegistrationDraftService(
            RegistrationDraftRepository draftRepository,
            UserRepository userRepository,
            FaceVerificationSessionRepository faceSessionRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService,
            FaceVerificationService faceVerificationService,
            JwtService jwtService
    ) {
        this.draftRepository = draftRepository;
        this.userRepository = userRepository;
        this.faceSessionRepository = faceSessionRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.faceVerificationService = faceVerificationService;
        this.jwtService = jwtService;
    }

    /**
     * Creates or refreshes a temporary registration draft. This method deliberately
     * does not create a User row and does not issue a JWT.
     */
    @Transactional
    public RegistrationDraftDtos.MessageResponse startRegistration(
            RegistrationDraftDtos.StartRequest request
    ) {
        validateStartRequest(request);

        String email = normalizeEmail(request.email());
        String phone = normalizePhone(request.phone());

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with this email already exists. Please log in.");
        }
        if (phone != null && userRepository.existsByPhone(phone)) {
            throw new IllegalArgumentException("An account with this phone number already exists.");
        }

        LocalDateTime now = LocalDateTime.now();
        draftRepository.deleteAllByExpiresAtBefore(now);

        FaceVerificationSession faceSession = faceSessionRepository
                .findBySessionToken(request.verificationSessionToken().trim())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Photo verification session not found. Please upload and verify your photo again."));

        validateFaceSession(faceSession, now);

        RegistrationDraft draft = draftRepository.findByEmail(email).orElseGet(RegistrationDraft::new);
        if (draft.getExpiresAt() != null && draft.getExpiresAt().isAfter(now)
                && draft.getVerificationSessionToken() != null
                && !draft.getVerificationSessionToken().equals(request.verificationSessionToken().trim())) {
            // Replacing a draft is allowed only after validating the new session above.
            draft.setInterests(null);
            draft.setAge(null);
            draft.setGender(null);
            draft.setCity(null);
            draft.setLatitude(null);
            draft.setLongitude(null);
            draft.setBio(null);
            draft.setEmailVerifiedAt(null);
        }

        // Enforce phone uniqueness across temporary drafts as well.
        if (phone != null) {
            draftRepository.findByEmail(email).ifPresent(existing -> {
                if (existing.getPhone() != null && !existing.getPhone().equals(phone)) {
                    // The same email may update its phone; uniqueness is checked below via repository lookup.
                }
            });
            if (draftRepository.existsByPhone(phone)) {
                RegistrationDraft phoneOwner = draftRepository.findByEmail(email).orElse(null);
                if (phoneOwner == null || !phone.equals(phoneOwner.getPhone())) {
                    throw new IllegalArgumentException("A registration draft with this phone number already exists.");
                }
            }
        }

        draft.setFullName(request.fullName().trim());
        draft.setEmail(email);
        draft.setPhone(phone);
        draft.setPasswordHash(passwordEncoder.encode(request.password()));
        draft.setVerificationSessionToken(request.verificationSessionToken().trim());
        draft.setOtpAttempts(0);
        draft.setExpiresAt(now.plusHours(DRAFT_VALIDITY_HOURS));
        draft.setOtpSentAt(null);
        draft.setOtpExpiresAt(null);
        draft.setOtpHash(null);

        // The session is now held by this unguessable draft token and can remain
        // valid throughout the 24-hour registration window.
        faceSession.setExpiresAt(draft.getExpiresAt());
        faceSessionRepository.save(faceSession);

        String plainOtp = issueOtp(draft, now);
        draftRepository.save(draft);
        emailService.sendVerificationOtp(email, draft.getFullName(), plainOtp);

        return new RegistrationDraftDtos.MessageResponse(
                "Registration details saved temporarily. Please check your email for the verification OTP."
        );
    }

    @Transactional(noRollbackFor = IllegalArgumentException.class)
    public Object verifyOtp(
            RegistrationDraftDtos.VerifyOtpRequest request
    ) {
        if (request == null || request.email() == null || request.email().isBlank()
                || request.otp() == null || !request.otp().matches("\\d{6}")) {
            throw new IllegalArgumentException("Enter a valid 6-digit email verification OTP.");
        }

        LocalDateTime now = LocalDateTime.now();
        RegistrationDraft draft = getActiveDraft(request.email(), now);

        if (draft.getEmailVerifiedAt() != null) {
            String registrationToken = randomToken();
            draft.setRegistrationTokenHash(sha256(registrationToken));
            draftRepository.save(draft);
            return new RegistrationDraftDtos.VerifiedResponse(
                    "Email is already verified. Continue to onboarding.", registrationToken);
        }
        if (draft.getOtpHash() == null || draft.getOtpExpiresAt() == null
                || !draft.getOtpExpiresAt().isAfter(now)) {
            throw new IllegalArgumentException("OTP has expired. Please request a new OTP.");
        }
        if (draft.getOtpAttempts() != null && draft.getOtpAttempts() >= MAX_OTP_ATTEMPTS) {
            throw new IllegalArgumentException("Maximum OTP attempts reached. Please request a new OTP.");
        }

        draft.setOtpAttempts((draft.getOtpAttempts() == null ? 0 : draft.getOtpAttempts()) + 1);
        if (!constantTimeEquals(draft.getOtpHash(), sha256(request.otp()))) {
            draftRepository.save(draft);
            throw new IllegalArgumentException("Incorrect OTP. Please try again.");
        }

        draft.setEmailVerifiedAt(now);
        String registrationToken = randomToken();
        draft.setRegistrationTokenHash(sha256(registrationToken));
        draft.setOtpHash(null);
        draft.setOtpExpiresAt(null);
        draft.setOtpAttempts(0);
        draftRepository.save(draft);

        return new RegistrationDraftDtos.VerifiedResponse(
                "Email verified successfully. Continue to complete your onboarding.", registrationToken
        );
    }

    @Transactional
    public RegistrationDraftDtos.MessageResponse resendOtp(RegistrationDraftDtos.EmailRequest request) {
        if (request == null || request.email() == null || request.email().isBlank()) {
            throw new IllegalArgumentException("Email is required.");
        }

        LocalDateTime now = LocalDateTime.now();
        RegistrationDraft draft = getActiveDraft(request.email(), now);
        if (draft.getEmailVerifiedAt() != null) {
            throw new IllegalArgumentException("This email has already been verified.");
        }
        if (draft.getOtpSentAt() != null
                && draft.getOtpSentAt().plusSeconds(RESEND_COOLDOWN_SECONDS).isAfter(now)) {
            long remaining = java.time.Duration.between(
                    now, draft.getOtpSentAt().plusSeconds(RESEND_COOLDOWN_SECONDS)
            ).toSeconds();
            throw new IllegalArgumentException("Please wait " + Math.max(1, remaining)
                    + " seconds before requesting another OTP.");
        }

        String plainOtp = issueOtp(draft, now);
        draftRepository.save(draft);
        emailService.sendVerificationOtp(draft.getEmail(), draft.getFullName(), plainOtp);

        return new RegistrationDraftDtos.MessageResponse("A new verification OTP has been sent.");
    }

    @Transactional
    public AuthDtos.AuthResponse completeRegistration(RegistrationDraftDtos.CompleteRequest request) {
        if (request == null || request.registrationToken() == null || request.registrationToken().length() < 32)
            throw new IllegalArgumentException("Your registration session is invalid. Please verify your email again.");
        RegistrationDraft draft = draftRepository.findByRegistrationTokenHash(sha256(request.registrationToken()))
                .orElseThrow(() -> new IllegalArgumentException("Registration session is invalid or already used."));
        LocalDateTime now = LocalDateTime.now();
        if (draft.getExpiresAt() == null || !draft.getExpiresAt().isAfter(now))
            throw new IllegalArgumentException("Your registration session expired. Please register again.");
        if (draft.getEmailVerifiedAt() == null)
            throw new IllegalArgumentException("Please verify your email before completing onboarding.");
        if (request.age() == null || request.age() < 18 || request.age() > 120)
            throw new IllegalArgumentException("Age must be between 18 and 120.");
        if (request.gender() == null || request.gender().isBlank() || request.gender().length() > 30)
            throw new IllegalArgumentException("Please select a valid gender.");
        if (request.city() == null || request.city().isBlank() || request.city().length() > 120)
            throw new IllegalArgumentException("City or area is required.");
        if (request.latitude() == null || request.longitude() == null || request.latitude() < -90 || request.latitude() > 90 || request.longitude() < -180 || request.longitude() > 180)
            throw new IllegalArgumentException("A valid location is required.");
        if (request.bio() == null || request.bio().isBlank() || request.bio().length() > 500)
            throw new IllegalArgumentException("A bio of up to 500 characters is required.");
        if (request.interests() == null || request.interests().isEmpty())
            throw new IllegalArgumentException("Choose at least one interest.");
        if (userRepository.existsByEmail(draft.getEmail()))
            throw new IllegalArgumentException("An account with this email already exists. Please log in.");
        if (draft.getPhone() != null && userRepository.existsByPhone(draft.getPhone()))
            throw new IllegalArgumentException("An account with this phone number already exists.");

        User user = new User();
        user.setFullName(draft.getFullName()); user.setEmail(draft.getEmail()); user.setPhone(draft.getPhone());
        user.setPasswordHash(draft.getPasswordHash()); user.setVerified(true); user.setAge(request.age());
        user.setGender(request.gender().trim()); user.setCity(request.city().trim());
        user.setLatitude(request.latitude()); user.setLongitude(request.longitude()); user.setBio(request.bio().trim());
        user.setProfileCompleted(true); user.setTrustScore(50.0); user.setAverageRating(0.0); user.setReviewCount(0);
        user.setInterests(request.interests());
        User saved = userRepository.saveAndFlush(user);

        FaceVerificationSession session = faceVerificationService.consumeSessionForUser(draft.getVerificationSessionToken(), saved);
        boolean serverVerified = faceVerificationService.isSessionServerVerified(session);
        saved.setProfileImageUrl(session.getPhotoUrl()); saved.setProfileImagePublicId(session.getPhotoPublicId());
        saved.setFaceVerified(serverVerified);
        saved.setFaceVerifiedAt(serverVerified ? (session.getVerifiedAt() != null ? session.getVerifiedAt() : now) : null);
        saved.setBiometricConsentAt(session.getConsentAt());
        saved = userRepository.save(saved);
        String jwt = jwtService.generateToken(saved.getEmail());
        AuthDtos.AuthResponse response = new AuthDtos.AuthResponse(jwt, saved.getId(), saved.getFullName(), saved.getEmail(), saved.getProfileCompleted());
        draftRepository.delete(draft);
        return response;
    }

    private String randomToken() {
        byte[] bytes = new byte[32]; secureRandom.nextBytes(bytes);
        return java.util.Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String issueOtp(RegistrationDraft draft, LocalDateTime now) {
        StringBuilder otp = new StringBuilder(OTP_LENGTH);
        for (int i = 0; i < OTP_LENGTH; i++) {
            otp.append(secureRandom.nextInt(10));
        }
        String plainOtp = otp.toString();
        draft.setOtpHash(sha256(plainOtp));
        draft.setOtpSentAt(now);
        draft.setOtpExpiresAt(now.plusMinutes(OTP_VALIDITY_MINUTES));
        draft.setOtpAttempts(0);
        return plainOtp;
    }

    private RegistrationDraft getActiveDraft(String emailValue, LocalDateTime now) {
        String email = normalizeEmail(emailValue);
        RegistrationDraft draft = draftRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Registration draft not found. Please start registration again."));
        if (draft.getExpiresAt() == null || !draft.getExpiresAt().isAfter(now)) {
            draftRepository.delete(draft);
            throw new IllegalArgumentException("Your registration session expired. Please register again.");
        }
        return draft;
    }

    private void validateStartRequest(RegistrationDraftDtos.StartRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Registration details are required.");
        }
        if (request.fullName() == null || request.fullName().isBlank()) {
            throw new IllegalArgumentException("Full name is required.");
        }
        if (request.fullName().trim().length() > 120) {
            throw new IllegalArgumentException("Full name must be 120 characters or fewer.");
        }
        if (request.email() == null || request.email().isBlank() || request.email().length() > 190
                || !request.email().trim().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new IllegalArgumentException("Enter a valid email address.");
        }
        if (request.password() == null || request.password().length() < 6) {
            throw new IllegalArgumentException("Password must contain at least 6 characters.");
        }
        if (request.phone() != null && !request.phone().isBlank() && request.phone().trim().length() > 30) {
            throw new IllegalArgumentException("Phone number must be 30 characters or fewer.");
        }
        if (request.verificationSessionToken() == null || request.verificationSessionToken().isBlank()) {
            throw new IllegalArgumentException("Complete the mandatory photo and live selfie submission first.");
        }
    }

    private void validateFaceSession(FaceVerificationSession session, LocalDateTime now) {
        if (session.getStatus() == FaceVerificationSession.Status.CONSUMED
                || session.getStatus() == FaceVerificationSession.Status.FAILED) {
            throw new IllegalArgumentException("This photo verification session cannot be used. Please verify your photo again.");
        }
        if (session.getExpiresAt() == null || !session.getExpiresAt().isAfter(now)) {
            throw new IllegalArgumentException("Photo verification session expired. Please verify your photo again.");
        }
        if (!Boolean.TRUE.equals(session.getConsentGiven()) || session.getConsentAt() == null) {
            throw new IllegalArgumentException("Photo upload, live selfie submission, and consent are required.");
        }
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizePhone(String phone) {
        return phone == null || phone.isBlank() ? null : phone.trim();
    }

    private String sha256(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 is unavailable.", ex);
        }
    }

    private boolean constantTimeEquals(String expected, String actual) {
        return MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8),
                actual.getBytes(StandardCharsets.UTF_8)
        );
    }
}
