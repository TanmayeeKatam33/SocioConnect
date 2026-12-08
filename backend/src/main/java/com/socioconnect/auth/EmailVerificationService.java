
package com.socioconnect.auth;

import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Locale;

@Service
public class EmailVerificationService {

    private final EmailVerificationTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    private static final int OTP_EXPIRY_MINUTES = 5;
    private static final int MAX_ATTEMPTS = 5;
    private static final int RESEND_COOLDOWN_SECONDS = 60;

    public EmailVerificationService(
            EmailVerificationTokenRepository tokenRepository,
            UserRepository userRepository,
            EmailService emailService) {

        this.tokenRepository = tokenRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    // Generate and send OTP during registration
    @Transactional
    public void sendVerificationOtp(User user) {

        int otpNumber = secureRandom.nextInt(1_000_000);
        String otp = String.format("%06d", otpNumber);

        String otpHash = hashOtp(otp);

        tokenRepository.deleteAllByUserId(user.getId());

        EmailVerificationToken verificationToken =
                new EmailVerificationToken();

        verificationToken.setUserId(user.getId());
        verificationToken.setTokenHash(otpHash);
        verificationToken.setExpiresAt(
                LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES)
        );
        verificationToken.setAttempts(0);

        tokenRepository.save(verificationToken);

        emailService.sendVerificationOtp(
                user.getEmail(),
                user.getFullName(),
                otp
        );
    }

    // Verify OTP and return the verified user
    @Transactional(noRollbackFor = IllegalArgumentException.class)
    public User verifyOtp(String email, String otp) {

        if (email == null || email.isBlank()
                || otp == null || !otp.matches("\\d{6}")) {

            throw new IllegalArgumentException(
                    "Please enter a valid email and 6-digit OTP."
            );
        }

        String normalizedEmail =
                email.trim().toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Invalid email or OTP."
                        )
                );

        if (Boolean.TRUE.equals(user.getVerified())) {
            throw new IllegalArgumentException(
                    "Your email is already verified."
            );
        }

        EmailVerificationToken verificationToken =
                tokenRepository
                        .findFirstByUserIdOrderByCreatedAtDesc(user.getId())
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "OTP not found. Please request a new OTP."
                                )
                        );

        if (verificationToken.getUsedAt() != null) {
            throw new IllegalArgumentException(
                    "This OTP has already been used."
            );
        }

        if (verificationToken.getExpiresAt()
                .isBefore(LocalDateTime.now())) {

            throw new IllegalArgumentException(
                    "OTP has expired. Please request a new OTP."
            );
        }

        if (verificationToken.getAttempts() >= MAX_ATTEMPTS) {
            throw new IllegalArgumentException(
                    "Maximum OTP attempts exceeded. Please request a new OTP."
            );
        }

        String enteredOtpHash = hashOtp(otp);

        if (!enteredOtpHash.equals(verificationToken.getTokenHash())) {

            verificationToken.setAttempts(
                    verificationToken.getAttempts() + 1
            );

            tokenRepository.save(verificationToken);

            throw new IllegalArgumentException(
                    "Incorrect OTP. Please try again."
            );
        }

        // Mark email as verified
        user.setVerified(true);
        userRepository.save(user);

        // Mark OTP as used
        verificationToken.setUsedAt(LocalDateTime.now());
        tokenRepository.save(verificationToken);

        return user;
    }

    // Resend OTP with 60-second cooldown
    @Transactional
    public void resendVerificationOtp(String email) {

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email is required.");
        }

        String normalizedEmail =
                email.trim().toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() ->
                        new IllegalArgumentException("Account not found.")
                );

        if (Boolean.TRUE.equals(user.getVerified())) {
            throw new IllegalArgumentException(
                    "Your email is already verified."
            );
        }

        var existingToken =
                tokenRepository
                        .findFirstByUserIdOrderByCreatedAtDesc(user.getId());

        if (existingToken.isPresent()) {

            LocalDateTime otpSentAt =
                    existingToken.get().getExpiresAt()
                            .minusMinutes(OTP_EXPIRY_MINUTES);

            LocalDateTime resendAllowedAt =
                    otpSentAt.plusSeconds(RESEND_COOLDOWN_SECONDS);

            if (LocalDateTime.now().isBefore(resendAllowedAt)) {
                throw new IllegalArgumentException(
                        "Please wait 60 seconds before requesting another OTP."
                );
            }
        }

        sendVerificationOtp(user);
    }

    // Hash OTP before storing it in the database
    private String hashOtp(String otp) {

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    otp.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hash);

        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Unable to process OTP.",
                    exception
            );
        }
    }
}
