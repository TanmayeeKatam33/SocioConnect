package com.socioconnect.verification;

import java.util.List;

/**
 * Trusted server-side provider abstraction for face liveness and profile-photo matching.
 * Client-submitted liveness or similarity scores must never replace this check.
 */
public interface FaceVerificationProvider {

    /**
     * @return true only when a genuine server-side liveness and face-matching provider is active.
     */
    boolean isConfigured();

    /**
     * Verifies ordered live frame bytes against the stored profile photo bytes on the server.
     */
    VerificationResult verify(
            byte[] referencePhotoBytes,
            List<byte[]> liveFrameBytesList,
            String livenessChallenge
    );

    record VerificationResult(
            boolean configured,
            boolean livenessPassed,
            boolean faceMatched,
            Double similarityScore,
            boolean challengePassed,
            boolean antiSpoofPassed,
            String message
    ) {
        public boolean isVerified() {
            return configured
                    && livenessPassed
                    && faceMatched
                    && challengePassed
                    && antiSpoofPassed;
        }
    }
}
