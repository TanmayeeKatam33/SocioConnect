package com.socioconnect.verification;

import com.socioconnect.exception.BadRequestException;
import com.socioconnect.user.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

@Service
public class FaceVerificationService {

    private static final double MIN_SIMILARITY_SCORE = 0.48;
    private static final int MIN_LIVE_FRAME_COUNT = 6;
    private static final int MAX_LIVE_FRAME_COUNT = 12;
    private static final long MAX_TOTAL_LIVE_FRAME_BYTES = 8L * 1024 * 1024;
    private static final List<String> HEAD_TURN_POSES = List.of("HEAD_LEFT", "HEAD_RIGHT", "HEAD_CENTER");

    private final ProfilePhotoStorage profilePhotoStorage;
    private final FaceVerificationSessionRepository sessionRepository;
    private final FaceVerificationProvider faceVerificationProvider;
    private final SecureRandom secureRandom = new SecureRandom();

    public FaceVerificationService(
            ProfilePhotoStorage profilePhotoStorage,
            FaceVerificationSessionRepository sessionRepository
    ) {
        this(profilePhotoStorage, sessionRepository, new NoopFaceVerificationProvider());
    }

    @Autowired
    public FaceVerificationService(
            ProfilePhotoStorage profilePhotoStorage,
            FaceVerificationSessionRepository sessionRepository,
            FaceVerificationProvider faceVerificationProvider
    ) {
        this.profilePhotoStorage = profilePhotoStorage;
        this.sessionRepository = sessionRepository;
        this.faceVerificationProvider = faceVerificationProvider != null
                ? faceVerificationProvider
                : new NoopFaceVerificationProvider();
    }

    @Transactional
    public StartSessionResponse startSession(MultipartFile photo) {
        FileStorageService.StoredPhoto stored = profilePhotoStorage.storeProfilePhoto(photo);

        String token = UUID.randomUUID().toString().replace("-", "")
                + UUID.randomUUID().toString().replace("-", "").substring(0, 16);
        List<String> challengePoses = new ArrayList<>(HEAD_TURN_POSES);
        Collections.shuffle(challengePoses, secureRandom);
        String challenge = String.join(",", challengePoses);
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(20);

        FaceVerificationSession session = new FaceVerificationSession();
        session.setSessionToken(token);
        session.setPhotoFilename(stored.filename());
        session.setPhotoUrl(stored.url());
        session.setPhotoPublicId(stored.publicId());
        session.setLivenessChallenge(challenge);
        session.setExpiresAt(expiresAt);
        session.setStatus(FaceVerificationSession.Status.PENDING);

        sessionRepository.save(session);

        return new StartSessionResponse(
                token,
                stored.url(),
                challenge,
                challengeInstruction(challenge),
                expiresAt
        );
    }

    /**
     * Completes a verification submission using ONLY server-controlled validation and provider output.
     * Any client-submitted liveness flags, similarity scores, or verification flags are ignored.
     */
    @Transactional
    public CompleteVerificationResponse completeVerification(
            String sessionToken,
            boolean consentGiven,
            List<MultipartFile> liveFrames
    ) {
        if (sessionToken == null || sessionToken.isBlank()) {
            throw new BadRequestException("Verification session token is required.");
        }

        FaceVerificationSession session = sessionRepository.findBySessionToken(sessionToken.trim())
                .orElseThrow(() -> new BadRequestException("Verification session not found. Please re-upload your photo."));

        if (session.getStatus() == FaceVerificationSession.Status.CONSUMED) {
            throw new BadRequestException("This verification session has already been used.");
        }
        if (session.getExpiresAt().isBefore(LocalDateTime.now())) {
            session.setStatus(FaceVerificationSession.Status.FAILED);
            sessionRepository.save(session);
            throw new BadRequestException("Verification session expired. Please upload your photo again.");
        }

        if (!consentGiven) {
            throw new BadRequestException("Explicit consent is required before completing face verification.");
        }

        if (liveFrames == null
                || liveFrames.size() < MIN_LIVE_FRAME_COUNT
                || liveFrames.size() > MAX_LIVE_FRAME_COUNT) {
            throw new BadRequestException("Between 6 and 12 ordered live frames are required.");
        }

        long totalFrameBytes = 0;
        for (MultipartFile frame : liveFrames) {
            profilePhotoStorage.validateImageFile(frame, "live frame");
            totalFrameBytes += frame.getSize();
            if (totalFrameBytes > MAX_TOTAL_LIVE_FRAME_BYTES) {
                throw new BadRequestException("Live verification frames are too large.");
            }
        }

        session.setConsentGiven(true);
        session.setConsentAt(LocalDateTime.now());

        if (!faceVerificationProvider.isConfigured()) {
            session.setLivenessPassed(false);
            session.setFaceMatched(false);
            session.setSimilarityScore(null);
            session.setVerifiedAt(null);
            session.setStatus(FaceVerificationSession.Status.PENDING);
            sessionRepository.save(session);

            return new CompleteVerificationResponse(
                    false,
                    true,
                    FaceVerificationSession.Status.PENDING.name(),
                    session.getSessionToken(),
                    session.getPhotoUrl(),
                    null,
                    "Profile photo and live selfie submitted. Trusted server-side face verification is not yet configured, so your account remains unverified until server verification is enabled."
            );
        }

        List<byte[]> liveFrameBytesList = new ArrayList<>(liveFrames.size());
        try {
            for (MultipartFile frame : liveFrames) {
                liveFrameBytesList.add(frame.getBytes());
            }
        } catch (IOException ex) {
            throw new IllegalStateException("Unable to read live verification frames.", ex);
        }
        byte[] referencePhotoBytes = profilePhotoStorage.loadPhotoBytes(
                session.getPhotoFilename(),
                session.getPhotoPublicId(),
                session.getPhotoUrl()
        );

        FaceVerificationProvider.VerificationResult providerResult = faceVerificationProvider.verify(
                referencePhotoBytes,
                liveFrameBytesList,
                session.getLivenessChallenge()
        );

        if (providerResult == null || !providerResult.configured()) {
            session.setLivenessPassed(false);
            session.setFaceMatched(false);
            session.setSimilarityScore(null);
            session.setVerifiedAt(null);
            session.setStatus(FaceVerificationSession.Status.PENDING);
            sessionRepository.save(session);

            return new CompleteVerificationResponse(
                    false,
                    true,
                    FaceVerificationSession.Status.PENDING.name(),
                    session.getSessionToken(),
                    session.getPhotoUrl(),
                    null,
                    "Trusted server-side face verification provider is unavailable; verification remains pending."
            );
        }

        Double serverScore = providerResult.similarityScore();
        boolean serverChallengePassed = providerResult.challengePassed();
        boolean serverAntiSpoofPassed = providerResult.antiSpoofPassed();
        boolean serverLivenessPassed = providerResult.livenessPassed()
                && serverChallengePassed
                && serverAntiSpoofPassed;
        boolean serverFaceMatched = providerResult.faceMatched()
                && serverScore != null
                && serverScore >= MIN_SIMILARITY_SCORE;

        session.setLivenessPassed(serverLivenessPassed);
        session.setSimilarityScore(serverScore);
        session.setFaceMatched(serverFaceMatched);

        if (!serverLivenessPassed) {
            session.setStatus(FaceVerificationSession.Status.FAILED);
            sessionRepository.save(session);
            throw new BadRequestException("Server liveness check failed. Please retry with your live camera.");
        }

        if (!serverFaceMatched) {
            session.setStatus(FaceVerificationSession.Status.FAILED);
            sessionRepository.save(session);
            throw new BadRequestException("Your live selfie did not sufficiently match your uploaded profile photo.");
        }

        session.setStatus(FaceVerificationSession.Status.VERIFIED);
        session.setVerifiedAt(LocalDateTime.now());
        sessionRepository.save(session);

        return new CompleteVerificationResponse(
                true,
                false,
                FaceVerificationSession.Status.VERIFIED.name(),
                session.getSessionToken(),
                session.getPhotoUrl(),
                serverScore,
                "Server-side face verification succeeded. Your live selfie was discarded and will not be stored."
        );
    }

    public boolean isServerProviderConfigured() {
        return faceVerificationProvider.isConfigured();
    }

    public boolean isSessionServerVerified(FaceVerificationSession session) {
        return session != null
                && session.getStatus() == FaceVerificationSession.Status.VERIFIED
                && Boolean.TRUE.equals(session.getConsentGiven())
                && session.getConsentAt() != null
                && Boolean.TRUE.equals(session.getLivenessPassed())
                && Boolean.TRUE.equals(session.getFaceMatched());
    }

    @Transactional
    public FaceVerificationSession consumeSessionForUser(String sessionToken, User user) {
        if (sessionToken == null || sessionToken.isBlank()) {
            throw new BadRequestException("Mandatory profile photo and face verification submission must be completed.");
        }

        FaceVerificationSession session = sessionRepository.findBySessionToken(sessionToken.trim())
                .orElseThrow(() -> new BadRequestException("Invalid face verification session. Please verify your photo again."));

        if (session.getStatus() == FaceVerificationSession.Status.CONSUMED) {
            throw new BadRequestException("This verification session has already been used.");
        }
        if (session.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Face verification session expired. Please verify your photo again.");
        }
        if (session.getStatus() == FaceVerificationSession.Status.FAILED) {
            throw new BadRequestException("Face verification failed. Please upload your photo and retry verification.");
        }
        if (!Boolean.TRUE.equals(session.getConsentGiven()) || session.getConsentAt() == null) {
            throw new BadRequestException("Biometric consent and live selfie submission must be completed first.");
        }

        boolean serverVerified = isSessionServerVerified(session);
        boolean pendingAccepted = !faceVerificationProvider.isConfigured()
                && session.getStatus() == FaceVerificationSession.Status.PENDING;

        if (!serverVerified && !pendingAccepted) {
            throw new BadRequestException("Face verification has not passed server verification.");
        }

        session.setStatus(FaceVerificationSession.Status.CONSUMED);
        session.setConsumedByUserId(user != null ? user.getId() : null);
        sessionRepository.save(session);

        // Restore logical VERIFIED flag in memory only when genuine server verification had succeeded
        if (serverVerified) {
            session.setStatus(FaceVerificationSession.Status.VERIFIED);
        } else {
            session.setStatus(FaceVerificationSession.Status.PENDING);
        }
        return session;
    }

    private String challengeInstruction(String challenge) {
        return "Follow the on-screen head-turn prompts in order.";
    }

    public record StartSessionResponse(
            String sessionToken,
            String photoUrl,
            String livenessChallenge,
            String instruction,
            LocalDateTime expiresAt
    ) {
    }

    public record CompleteVerificationResponse(
            boolean verified,
            boolean pendingServerVerification,
            String verificationStatus,
            String sessionToken,
            String photoUrl,
            Double similarityScore,
            String message
    ) {
    }
}
