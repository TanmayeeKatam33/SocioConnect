package com.socioconnect.verification;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.UUID;

/**
 * Server-side face matching and active-liveness provider backed by the Python FastAPI service.
 */
@Component
@ConditionalOnExpression("'${app.face-verification.service-url:}'.trim().length() > 0")
public class PythonFaceVerificationProvider implements FaceVerificationProvider {

    private static final Logger log = LoggerFactory.getLogger(PythonFaceVerificationProvider.class);
    private static final String MATCH_PATH = "/match";
    private static final String INTERNAL_TOKEN_HEADER = "X-Face-Service-Token";
    private static final String BOUNDARY_PREFIX = "----socioconnect-face-";
    private static final int MIN_LIVE_FRAMES = 6;
    private static final int MAX_LIVE_FRAMES = 12;
    private static final long MAX_TOTAL_FRAME_BYTES = 8L * 1024 * 1024;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient;
    private final String serviceUrl;
    private final String apiKey;
    private final long readTimeoutMs;
    private final boolean configured;

    @Autowired
    public PythonFaceVerificationProvider(
            @Value("${app.face-verification.service-url:}") String serviceUrl,
            @Value("${app.face-verification.api-key:}") String apiKey,
            @Value("${app.face-verification.connect-timeout-ms:3000}") long connectTimeoutMs,
            @Value("${app.face-verification.read-timeout-ms:10000}") long readTimeoutMs
    ) {
        this.serviceUrl = normalizeBaseUrl(serviceUrl);
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.readTimeoutMs = Math.max(readTimeoutMs, 1);
        this.configured = !this.serviceUrl.isBlank();

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofMillis(Math.max(connectTimeoutMs, 1)))
                .followRedirects(HttpClient.Redirect.NEVER)
                .build();
    }

    PythonFaceVerificationProvider(
            HttpClient httpClient,
            String serviceUrl,
            String apiKey,
            long readTimeoutMs
    ) {
        this.httpClient = httpClient;
        this.serviceUrl = normalizeBaseUrl(serviceUrl);
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.readTimeoutMs = Math.max(readTimeoutMs, 1);
        this.configured = !this.serviceUrl.isBlank();
    }

    @Override
    public boolean isConfigured() {
        return configured;
    }

    @Override
    public VerificationResult verify(
            byte[] referencePhotoBytes,
            List<byte[]> liveFrameBytesList,
            String livenessChallenge
    ) {
        if (!configured) {
            return unconfiguredResult();
        }

        if (referencePhotoBytes == null || referencePhotoBytes.length == 0) {
            return failureResult("Missing reference photo for face verification.");
        }
        if (liveFrameBytesList == null
                || liveFrameBytesList.size() < MIN_LIVE_FRAMES
                || liveFrameBytesList.size() > MAX_LIVE_FRAMES) {
            return failureResult("Invalid number of live verification frames.");
        }

        long totalFrameBytes = 0;
        for (byte[] frame : liveFrameBytesList) {
            if (frame == null || frame.length == 0) {
                return failureResult("Missing live verification frame data.");
            }
            totalFrameBytes += frame.length;
            if (totalFrameBytes > MAX_TOTAL_FRAME_BYTES) {
                return failureResult("Live verification frames are too large.");
            }
        }

        try {
            String boundary = BOUNDARY_PREFIX + UUID.randomUUID();
            byte[] body = buildMultipartBody(
                    boundary,
                    referencePhotoBytes,
                    detectImageContentType(referencePhotoBytes),
                    liveFrameBytesList,
                    livenessChallenge
            );

            HttpRequest.Builder requestBuilder = HttpRequest.newBuilder()
                    .uri(URI.create(serviceUrl + MATCH_PATH))
                    .timeout(Duration.ofMillis(readTimeoutMs))
                    .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                    .POST(HttpRequest.BodyPublishers.ofByteArray(body));

            if (!apiKey.isBlank()) {
                requestBuilder.header(INTERNAL_TOKEN_HEADER, apiKey);
            }

            HttpResponse<String> response = httpClient.send(
                    requestBuilder.build(),
                    HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
            );

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.warn("Face verification service returned HTTP {}", response.statusCode());
                return failureResult("Face verification service rejected the request.");
            }

            return parseResponse(response.body());
        } catch (Exception ex) {
            log.warn("Face verification service request failed ({})", ex.getClass().getSimpleName());
            return failureResult("Face verification service is unavailable. Please try again later.");
        }
    }

    private VerificationResult parseResponse(String responseBody) {
        if (responseBody == null || responseBody.isBlank()) {
            return failureResult("Face verification service returned an empty response.");
        }

        try {
            JsonNode root = objectMapper.readTree(responseBody);

            if (!root.isObject()) {
                return failureResult("Face verification service returned a malformed response.");
            }

            JsonNode faceMatchedNode = root.get("face_matched");
            JsonNode similarityNode = root.get("similarity_score");
            JsonNode livenessNode = root.get("liveness_passed");
            JsonNode challengeNode = root.get("challenge_passed");
            JsonNode antiSpoofNode = root.get("anti_spoof_passed");

            if (faceMatchedNode == null || !faceMatchedNode.isBoolean()
                    || livenessNode == null || !livenessNode.isBoolean()
                    || challengeNode == null || !challengeNode.isBoolean()
                    || antiSpoofNode == null || !antiSpoofNode.isBoolean()) {
                return failureResult("Face verification service response is missing verification status.");
            }
            if (similarityNode == null || !similarityNode.isNumber()) {
                return failureResult("Face verification service response is missing similarity score.");
            }

            boolean faceMatched = faceMatchedNode.asBoolean();
            Double similarityScore = similarityNode.asDouble();
            boolean livenessPassed = livenessNode.asBoolean();
            boolean challengePassed = challengeNode.asBoolean();
            boolean antiSpoofPassed = antiSpoofNode.asBoolean();
            String message = root.path("message").asText("Face verification completed.");

            return new VerificationResult(
                    true,
                    livenessPassed,
                    faceMatched,
                    similarityScore,
                    challengePassed,
                    antiSpoofPassed,
                    message
            );
        } catch (Exception ex) {
            return failureResult("Face verification service returned an invalid response.");
        }
    }

    private VerificationResult unconfiguredResult() {
        return new VerificationResult(
                false,
                false,
                false,
                null,
                false,
                false,
                "Face verification service is not configured."
        );
    }

    private VerificationResult failureResult(String message) {
        return new VerificationResult(
                true,
                false,
                false,
                null,
                false,
                false,
                message
        );
    }

    private static byte[] buildMultipartBody(
            String boundary,
            byte[] referencePhotoBytes,
            String referenceContentType,
            List<byte[]> liveFrameBytesList,
            String livenessChallenge
    ) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        String crlf = "\r\n";

        appendField(out, boundary, "challenge", livenessChallenge == null ? "" : livenessChallenge, crlf);
        appendPart(out, boundary, "reference_photo", filenameFor("reference", referenceContentType), referenceContentType, referencePhotoBytes, crlf);

        for (int i = 0; i < liveFrameBytesList.size(); i++) {
            byte[] frame = liveFrameBytesList.get(i);
            String contentType = detectImageContentType(frame);
            appendPart(
                    out,
                    boundary,
                    "live_frames",
                    filenameFor("live-frame-" + i, contentType),
                    contentType,
                    frame,
                    crlf
            );
        }

        try {
            out.write(("--" + boundary + "--" + crlf).getBytes(StandardCharsets.UTF_8));
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to build face verification request body.", ex);
        }
    }

    private static void appendField(
            ByteArrayOutputStream out,
            String boundary,
            String fieldName,
            String value,
            String crlf
    ) {
        try {
            String header = "--" + boundary + crlf
                    + "Content-Disposition: form-data; name=\"" + fieldName + "\"" + crlf
                    + crlf;
            out.write(header.getBytes(StandardCharsets.UTF_8));
            out.write((value == null ? "" : value).getBytes(StandardCharsets.UTF_8));
            out.write(crlf.getBytes(StandardCharsets.UTF_8));
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to build face verification request field.", ex);
        }
    }

    private static void appendPart(
            ByteArrayOutputStream out,
            String boundary,
            String fieldName,
            String filename,
            String contentType,
            byte[] bytes,
            String crlf
    ) {
        try {
            String header = "--" + boundary + crlf
                    + "Content-Disposition: form-data; name=\"" + fieldName + "\"; filename=\"" + filename + "\"" + crlf
                    + "Content-Type: " + contentType + crlf
                    + crlf;
            out.write(header.getBytes(StandardCharsets.UTF_8));
            out.write(bytes);
            out.write(crlf.getBytes(StandardCharsets.UTF_8));
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to build face verification request part.", ex);
        }
    }

    private static String filenameFor(String baseName, String contentType) {
        return "image/png".equals(contentType) ? baseName + ".png" : baseName + ".jpg";
    }

    private static String detectImageContentType(byte[] bytes) {
        if (bytes.length >= 8
                && (bytes[0] & 0xFF) == 0x89
                && (bytes[1] & 0xFF) == 0x50
                && (bytes[2] & 0xFF) == 0x4E
                && (bytes[3] & 0xFF) == 0x47) {
            return "image/png";
        }
        return "image/jpeg";
    }

    private static String normalizeBaseUrl(String url) {
        if (url == null) {
            return "";
        }
        String trimmed = url.trim();
        while (trimmed.endsWith("/")) {
            trimmed = trimmed.substring(0, trimmed.length() - 1);
        }
        return trimmed;
    }
}
