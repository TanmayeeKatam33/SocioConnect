package com.socioconnect.verification;

import org.junit.jupiter.api.Test;

import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class PythonFaceVerificationProviderTest {

    private static final byte[] REFERENCE_BYTES = new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0x00, 0x10};
    private static final byte[] FRAME_BYTES = new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0x00, 0x10};
    private static final List<byte[]> LIVE_FRAMES = List.of(
            FRAME_BYTES, FRAME_BYTES, FRAME_BYTES,
            FRAME_BYTES, FRAME_BYTES, FRAME_BYTES
    );
    private static final String CHALLENGE = "HEAD_LEFT,HEAD_RIGHT,HEAD_CENTER";

    @Test
    void returnsUnconfiguredWhenServiceUrlIsMissing() {
        PythonFaceVerificationProvider provider = new PythonFaceVerificationProvider(
                mock(HttpClient.class), "", "", 1000
        );

        assertFalse(provider.isConfigured());

        FaceVerificationProvider.VerificationResult result = provider.verify(
                REFERENCE_BYTES, LIVE_FRAMES, CHALLENGE
        );

        assertFalse(result.configured());
        assertFalse(result.livenessPassed());
        assertFalse(result.faceMatched());
        assertFalse(result.challengePassed());
        assertFalse(result.antiSpoofPassed());
        assertNull(result.similarityScore());
    }

    @Test
    @SuppressWarnings("unchecked")
    void returnsVerifiedOnlyWhenProviderReportsAllChecks() throws Exception {
        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> response = mock(HttpResponse.class);

        when(response.statusCode()).thenReturn(200);
        when(response.body()).thenReturn("{\"face_matched\":true,\"similarity_score\":0.91,\"liveness_passed\":true,\"challenge_passed\":true,\"anti_spoof_passed\":true,\"message\":\"Face comparison completed.\"}");
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(response);

        PythonFaceVerificationProvider provider = new PythonFaceVerificationProvider(
                httpClient, "http://localhost:8000/", "test-key", 1000
        );

        FaceVerificationProvider.VerificationResult result = provider.verify(
                REFERENCE_BYTES, LIVE_FRAMES, CHALLENGE
        );

        assertTrue(provider.isConfigured());
        assertTrue(result.configured());
        assertTrue(result.livenessPassed());
        assertTrue(result.faceMatched());
        assertTrue(result.challengePassed());
        assertTrue(result.antiSpoofPassed());
        assertEquals(0.91, result.similarityScore());
        verify(httpClient, times(1)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
    }

    @Test
    @SuppressWarnings("unchecked")
    void rejectsMissingSimilarityScore() throws Exception {
        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> response = mock(HttpResponse.class);

        when(response.statusCode()).thenReturn(200);
        when(response.body()).thenReturn("{\"face_matched\":true,\"liveness_passed\":true,\"challenge_passed\":true,\"anti_spoof_passed\":true}");
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(response);

        PythonFaceVerificationProvider provider = new PythonFaceVerificationProvider(
                httpClient, "http://localhost:8000", "", 1000
        );

        FaceVerificationProvider.VerificationResult result = provider.verify(
                REFERENCE_BYTES, LIVE_FRAMES, CHALLENGE
        );

        assertTrue(result.configured());
        assertFalse(result.faceMatched());
        assertFalse(result.challengePassed());
        assertFalse(result.antiSpoofPassed());
        assertNull(result.similarityScore());
    }

    @Test
    @SuppressWarnings("unchecked")
    void rejectsMissingChallengeOrAntiSpoofFields() throws Exception {
        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> response = mock(HttpResponse.class);

        when(response.statusCode()).thenReturn(200);
        when(response.body()).thenReturn("{\"face_matched\":true,\"similarity_score\":0.91,\"liveness_passed\":true}");
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(response);

        PythonFaceVerificationProvider provider = new PythonFaceVerificationProvider(
                httpClient, "http://localhost:8000", "", 1000
        );

        FaceVerificationProvider.VerificationResult result = provider.verify(
                REFERENCE_BYTES, LIVE_FRAMES, CHALLENGE
        );

        assertTrue(result.configured());
        assertFalse(result.faceMatched());
        assertFalse(result.challengePassed());
        assertFalse(result.antiSpoofPassed());
        assertNull(result.similarityScore());
    }

    @Test
    @SuppressWarnings("unchecked")
    void rejectsMalformedJsonResponse() throws Exception {
        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> response = mock(HttpResponse.class);

        when(response.statusCode()).thenReturn(200);
        when(response.body()).thenReturn("not-json");
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(response);

        PythonFaceVerificationProvider provider = new PythonFaceVerificationProvider(
                httpClient, "http://localhost:8000", "", 1000
        );

        FaceVerificationProvider.VerificationResult result = provider.verify(
                REFERENCE_BYTES, LIVE_FRAMES, CHALLENGE
        );

        assertTrue(result.configured());
        assertFalse(result.faceMatched());
        assertNull(result.similarityScore());
    }

    @Test
    @SuppressWarnings("unchecked")
    void rejectsNonSuccessHttpStatus() throws Exception {
        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> response = mock(HttpResponse.class);

        when(response.statusCode()).thenReturn(500);
        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(response);

        PythonFaceVerificationProvider provider = new PythonFaceVerificationProvider(
                httpClient, "http://localhost:8000", "", 1000
        );

        FaceVerificationProvider.VerificationResult result = provider.verify(
                REFERENCE_BYTES, LIVE_FRAMES, CHALLENGE
        );

        assertTrue(result.configured());
        assertFalse(result.faceMatched());
        assertNull(result.similarityScore());
    }

    @Test
    @SuppressWarnings("unchecked")
    void rejectsHttpClientFailure() throws Exception {
        HttpClient httpClient = mock(HttpClient.class);

        when(httpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenThrow(new java.io.IOException("connection refused"));

        PythonFaceVerificationProvider provider = new PythonFaceVerificationProvider(
                httpClient, "http://localhost:8000", "", 1000
        );

        FaceVerificationProvider.VerificationResult result = provider.verify(
                REFERENCE_BYTES, LIVE_FRAMES, CHALLENGE
        );

        assertTrue(result.configured());
        assertFalse(result.faceMatched());
        assertNull(result.similarityScore());
    }

    @Test
    void rejectsMissingImageBytes() {
        PythonFaceVerificationProvider provider = new PythonFaceVerificationProvider(
                mock(HttpClient.class), "http://localhost:8000", "", 1000
        );

        FaceVerificationProvider.VerificationResult result = provider.verify(
                new byte[0], LIVE_FRAMES, CHALLENGE
        );

        assertTrue(result.configured());
        assertFalse(result.faceMatched());
        assertNull(result.similarityScore());
    }

    @Test
    void rejectsInvalidFrameCount() {
        PythonFaceVerificationProvider provider = new PythonFaceVerificationProvider(
                mock(HttpClient.class), "http://localhost:8000", "", 1000
        );

        FaceVerificationProvider.VerificationResult result = provider.verify(
                REFERENCE_BYTES, List.of(FRAME_BYTES), CHALLENGE
        );

        assertTrue(result.configured());
        assertFalse(result.faceMatched());
        assertFalse(result.livenessPassed());
        assertNull(result.similarityScore());
    }
}
