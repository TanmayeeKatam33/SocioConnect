package com.socioconnect.verification;

import com.socioconnect.auth.AuthDtos;
import com.socioconnect.auth.AuthService;
import com.socioconnect.auth.EmailVerificationService;
import com.socioconnect.auth.JwtService;
import com.socioconnect.exception.BadRequestException;
import com.socioconnect.exception.GlobalExceptionHandler;
import com.socioconnect.safety.UserBlockRepository;
import com.socioconnect.user.User;
import com.socioconnect.user.UserDtos;
import com.socioconnect.user.UserRepository;
import com.socioconnect.user.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class FaceVerificationSecurityTest {

    private static final byte[] VALID_JPEG_BYTES = new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0x00, 0x10};

    @Mock
    private FaceVerificationSessionRepository sessionRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtService jwtService;
    @Mock
    private EmailVerificationService emailVerificationService;
    @Mock
    private UserBlockRepository userBlockRepository;

    private FileStorageService fileStorageService;
    private ProfilePhotoStorage profilePhotoStorage;
    private FaceVerificationService unconfiguredVerificationService;
    private AuthService authService;
    private UserService userService;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() throws Exception {
        Path tempUploadDir = Files.createTempDirectory("sc-step9-test");
        tempUploadDir.toFile().deleteOnExit();
        fileStorageService = new FileStorageService(tempUploadDir.toString());
        profilePhotoStorage = new LocalProfilePhotoStorage(fileStorageService);

        unconfiguredVerificationService = new FaceVerificationService(
                profilePhotoStorage,
                sessionRepository,
                new NoopFaceVerificationProvider()
        );
        authService = new AuthService(
                userRepository,
                passwordEncoder,
                jwtService,
                emailVerificationService,
                unconfiguredVerificationService
        );
        userService = new UserService(
                userRepository,
                profilePhotoStorage,
                userBlockRepository,
                unconfiguredVerificationService
        );

        FaceVerificationController controller =
                new FaceVerificationController(unconfiguredVerificationService, fileStorageService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    private List<MultipartFile> liveFrames() {
        List<MultipartFile> frames = new ArrayList<>();
        for (int i = 0; i < 6; i++) {
            frames.add(new MockMultipartFile("liveFrames", "frame-" + i + ".jpg", "image/jpeg", VALID_JPEG_BYTES));
        }
        return frames;
    }

    @Test
    void clientSubmittedFlagsCannotMarkSessionOrRegisteredUserAsFaceVerified() throws Exception {
        AtomicReference<FaceVerificationSession> storedSession = new AtomicReference<>();
        when(sessionRepository.save(any(FaceVerificationSession.class))).thenAnswer(inv -> {
            FaceVerificationSession s = inv.getArgument(0);
            storedSession.set(s);
            return s;
        });

        MockMultipartFile photo = new MockMultipartFile("photo", "profile.jpg", "image/jpeg", VALID_JPEG_BYTES);
        FaceVerificationService.StartSessionResponse started = unconfiguredVerificationService.startSession(photo);

        when(sessionRepository.findBySessionToken(started.sessionToken()))
                .thenAnswer(inv -> Optional.ofNullable(storedSession.get()));

        // Attacker sends forged livenessPassed=true, similarityScore=0.99, faceVerified=true
        MockMultipartHttpServletRequestBuilder completeRequest =
                multipart("/api/verification/complete");
        completeRequest.param("sessionToken", started.sessionToken());
        completeRequest.param("consentGiven", "true");
        completeRequest.param("livenessPassed", "true");
        completeRequest.param("similarityScore", "0.99");
        completeRequest.param("faceVerified", "true");
        for (int i = 0; i < 6; i++) {
            completeRequest.file(new MockMultipartFile("liveFrames", "frame-" + i + ".jpg", "image/jpeg", VALID_JPEG_BYTES));
        }
        mockMvc.perform(completeRequest)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verified").value(false))
                .andExpect(jsonPath("$.pendingServerVerification").value(true))
                .andExpect(jsonPath("$.verificationStatus").value("PENDING"))
                .andExpect(jsonPath("$.similarityScore").doesNotExist());

        FaceVerificationSession session = storedSession.get();
        assertNotNull(session);
        assertFalse(Boolean.TRUE.equals(session.getLivenessPassed()));
        assertFalse(Boolean.TRUE.equals(session.getFaceMatched()));
        assertNull(session.getSimilarityScore());
        assertNull(session.getVerifiedAt());
        assertEquals(FaceVerificationSession.Status.PENDING, session.getStatus());

        // Consuming session during registration keeps user.faceVerified = false
        when(userRepository.existsByEmail("asha@example.com")).thenReturn(false);
        when(passwordEncoder.encode("secret123")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            if (u.getId() == null) {
                u.setId(101L);
            }
            return u;
        });

        var regReq = new AuthDtos.RegisterRequest(
                "Asha Rao",
                "asha@example.com",
                null,
                "secret123",
                started.sessionToken()
        );
        authService.register(regReq);

        verify(userRepository, atLeast(2)).save(argThat(u ->
                Boolean.FALSE.equals(u.getFaceVerified())
                        && u.getFaceVerifiedAt() == null
        ));
    }

    @Test
    void registrationRejectsMissingOrUnconsentedVerificationSession() {
        when(userRepository.existsByEmail("bob@example.com")).thenReturn(false);
        when(passwordEncoder.encode("secret123")).thenReturn("hashed");

        // Missing token
        var missingReq = new AuthDtos.RegisterRequest("Bob", "bob@example.com", null, "secret123", "   ");
        assertThrows(IllegalArgumentException.class, () -> authService.register(missingReq));

        // Started session without calling /verification/complete (consentGiven = false)
        FaceVerificationSession unconsented = new FaceVerificationSession();
        unconsented.setSessionToken("tok-unconsented");
        unconsented.setPhotoFilename("p.jpg");
        unconsented.setPhotoUrl("/api/files/profile-photos/p.jpg");
        unconsented.setLivenessChallenge("BLINK");
        unconsented.setConsentGiven(false);
        unconsented.setStatus(FaceVerificationSession.Status.PENDING);
        unconsented.setExpiresAt(LocalDateTime.now().plusMinutes(10));

        when(sessionRepository.findBySessionToken("tok-unconsented")).thenReturn(Optional.of(unconsented));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(55L);
            return u;
        });

        var skipCompleteReq = new AuthDtos.RegisterRequest("Bob", "bob@example.com", null, "secret123", "tok-unconsented");
        assertThrows(BadRequestException.class, () -> authService.register(skipCompleteReq));
    }

    @Test
    void trustedServerProviderCanMarkVerifiedAndRejectsFailedMatches() {
        FaceVerificationProvider mockTrustedProvider = mock(FaceVerificationProvider.class);
        when(mockTrustedProvider.isConfigured()).thenReturn(true);

        FaceVerificationService serverVerifiedService = new FaceVerificationService(
                profilePhotoStorage,
                sessionRepository,
                mockTrustedProvider
        );

        AtomicReference<FaceVerificationSession> storedSession = new AtomicReference<>();
        when(sessionRepository.save(any(FaceVerificationSession.class))).thenAnswer(inv -> {
            FaceVerificationSession s = inv.getArgument(0);
            storedSession.set(s);
            return s;
        });

        MockMultipartFile photo = new MockMultipartFile("photo", "profile.jpg", "image/jpeg", VALID_JPEG_BYTES);
        FaceVerificationService.StartSessionResponse started = serverVerifiedService.startSession(photo);
        when(sessionRepository.findBySessionToken(started.sessionToken()))
                .thenAnswer(inv -> Optional.ofNullable(storedSession.get()));

        when(mockTrustedProvider.verify(any(), any(), any()))
                .thenReturn(new FaceVerificationProvider.VerificationResult(true, true, true, 0.91, true, true, "Matched"));

        FaceVerificationService.CompleteVerificationResponse okRes =
                serverVerifiedService.completeVerification(started.sessionToken(), true, liveFrames());

        assertTrue(okRes.verified());
        assertFalse(okRes.pendingServerVerification());
        assertEquals(0.91, okRes.similarityScore());
        assertEquals(FaceVerificationSession.Status.VERIFIED, storedSession.get().getStatus());
        assertNotNull(storedSession.get().getVerifiedAt());

        // Server provider mismatch rejects verification
        storedSession.get().setStatus(FaceVerificationSession.Status.PENDING);
        when(mockTrustedProvider.verify(any(), any(), any()))
                .thenReturn(new FaceVerificationProvider.VerificationResult(true, true, false, 0.21, true, true, "Mismatch"));

        assertThrows(BadRequestException.class, () ->
                serverVerifiedService.completeVerification(started.sessionToken(), true, liveFrames()));
        assertEquals(FaceVerificationSession.Status.FAILED, storedSession.get().getStatus());
    }

    @Test
    void profilePhotoChangeInvalidatesVerificationAndBlocksUpdateProfileBypass() {
        User verifiedUser = new User();
        verifiedUser.setId(9L);
        verifiedUser.setEmail("meera@example.com");
        verifiedUser.setFullName("Meera Nair");
        verifiedUser.setAge(26);
        verifiedUser.setGender("Female");
        verifiedUser.setCity("Hyderabad");
        verifiedUser.setLatitude(17.38);
        verifiedUser.setLongitude(78.48);
        verifiedUser.setBio("Hiker");
        verifiedUser.setInterests(Set.of("Hiking"));
        verifiedUser.setProfileImageUrl("/api/files/profile-photos/original.jpg");
        verifiedUser.setFaceVerified(true);
        verifiedUser.setFaceVerifiedAt(LocalDateTime.now().minusDays(1));

        when(userRepository.findByEmail("meera@example.com")).thenReturn(Optional.of(verifiedUser));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        // 1. Bypass attempt via PUT /api/users/me with different profileImageUrl is rejected
        var bypassReq = new UserDtos.ProfileUpdateRequest(
                "Meera Nair", null, 26, "Female", "Hyderabad", 17.38, 78.48, "Hiker",
                "https://attacker.example/fake.jpg", Set.of("Hiking")
        );
        assertThrows(BadRequestException.class, () -> userService.updateProfile("meera@example.com", bypassReq));
        assertEquals("/api/files/profile-photos/original.jpg", verifiedUser.getProfileImageUrl());
        assertTrue(verifiedUser.getFaceVerified());

        // 2. Verified user cannot replace photo without a re-verification session
        MockMultipartFile rawReplacement = new MockMultipartFile("photo", "new.jpg", "image/jpeg", VALID_JPEG_BYTES);
        assertThrows(BadRequestException.class, () ->
                userService.updateProfilePhoto("meera@example.com", rawReplacement, null));
        assertEquals("/api/files/profile-photos/original.jpg", verifiedUser.getProfileImageUrl());
        assertTrue(verifiedUser.getFaceVerified());

        // 3. Replacing photo with a new pending re-verification session invalidates previous verification
        AtomicReference<FaceVerificationSession> storedSession = new AtomicReference<>();
        when(sessionRepository.save(any(FaceVerificationSession.class))).thenAnswer(inv -> {
            FaceVerificationSession s = inv.getArgument(0);
            storedSession.set(s);
            return s;
        });

        FaceVerificationService.StartSessionResponse newSession = unconfiguredVerificationService.startSession(rawReplacement);
        when(sessionRepository.findBySessionToken(newSession.sessionToken()))
                .thenAnswer(inv -> Optional.ofNullable(storedSession.get()));

        unconfiguredVerificationService.completeVerification(newSession.sessionToken(), true, liveFrames());

        UserDtos.UserResponse updated = userService.updateProfilePhoto("meera@example.com", null, newSession.sessionToken());
        assertNotEquals("/api/files/profile-photos/original.jpg", updated.profileImageUrl());
        assertFalse(updated.faceVerified());
        assertNull(verifiedUser.getFaceVerifiedAt());
    }

    @Test
    void missingSimilarityScoreFromProviderIsRejected() {
        FaceVerificationProvider mockTrustedProvider = mock(FaceVerificationProvider.class);
        when(mockTrustedProvider.isConfigured()).thenReturn(true);

        FaceVerificationService serverVerifiedService = new FaceVerificationService(
                profilePhotoStorage,
                sessionRepository,
                mockTrustedProvider
        );

        AtomicReference<FaceVerificationSession> storedSession = new AtomicReference<>();
        when(sessionRepository.save(any(FaceVerificationSession.class))).thenAnswer(inv -> {
            FaceVerificationSession s = inv.getArgument(0);
            storedSession.set(s);
            return s;
        });

        MockMultipartFile photo = new MockMultipartFile("photo", "profile.jpg", "image/jpeg", VALID_JPEG_BYTES);
        FaceVerificationService.StartSessionResponse started = serverVerifiedService.startSession(photo);
        when(sessionRepository.findBySessionToken(started.sessionToken()))
                .thenAnswer(inv -> Optional.ofNullable(storedSession.get()));

        when(mockTrustedProvider.verify(any(), any(), any()))
                .thenReturn(new FaceVerificationProvider.VerificationResult(true, true, true, null, true, true, "Missing score"));

        assertThrows(BadRequestException.class, () ->
                serverVerifiedService.completeVerification(started.sessionToken(), true, liveFrames()));
        assertEquals(FaceVerificationSession.Status.FAILED, storedSession.get().getStatus());
    }
}
