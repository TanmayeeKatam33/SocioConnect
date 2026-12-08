package com.socioconnect.verification;

import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Safe default provider when no genuine server-side biometric service
 * (e.g. AWS Rekognition, Azure Face API, or a dedicated Python CV microservice)
 * is integrated yet. Never fabricates a verified result.
 */
@Component
@ConditionalOnExpression("('${app.face-verification.service-url:}'.trim().length() == 0) && ('${app.face-verification.noop-enabled:true}'.equalsIgnoreCase('true'))")
public class NoopFaceVerificationProvider implements FaceVerificationProvider {

    @Override
    public boolean isConfigured() {
        return false;
    }

    @Override
    public VerificationResult verify(
            byte[] referencePhotoBytes,
            List<byte[]> liveFrameBytesList,
            String livenessChallenge
    ) {
        return new VerificationResult(
                false,
                false,
                false,
                null,
                false,
                false,
                "Trusted server-side face verification provider is not configured; verification remains pending."
        );
    }
}
