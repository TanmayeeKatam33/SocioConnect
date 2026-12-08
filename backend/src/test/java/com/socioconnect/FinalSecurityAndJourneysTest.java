package com.socioconnect;

import com.socioconnect.auth.AuthDtos;
import com.socioconnect.auth.AuthService;
import com.socioconnect.auth.EmailService;
import com.socioconnect.auth.EmailVerificationService;
import com.socioconnect.auth.EmailVerificationToken;
import com.socioconnect.auth.EmailVerificationTokenRepository;
import com.socioconnect.auth.JwtService;
import com.socioconnect.common.CurrentUserService;
import com.socioconnect.connection.ConnectionRepository;
import com.socioconnect.connection.ConnectionRequest;
import com.socioconnect.connection.ConnectionService;
import com.socioconnect.connection.ConnectionStatus;
import com.socioconnect.discovery.CompatibilityService;
import com.socioconnect.discovery.DiscoveryDtos;
import com.socioconnect.discovery.DiscoveryService;
import com.socioconnect.exception.BadRequestException;
import com.socioconnect.exception.ForbiddenException;
import com.socioconnect.exception.GlobalExceptionHandler;
import com.socioconnect.match.Match;
import com.socioconnect.match.MatchRepository;
import com.socioconnect.match.MatchService;
import com.socioconnect.meetup.Meetup;
import com.socioconnect.meetup.MeetupFeedback;
import com.socioconnect.meetup.MeetupFeedbackRepository;
import com.socioconnect.meetup.MeetupRepository;
import com.socioconnect.meetup.MeetupStatus;
import com.socioconnect.message.MessageDtos;
import com.socioconnect.message.MessageRepository;
import com.socioconnect.message.MessageService;
import com.socioconnect.review.Review;
import com.socioconnect.review.ReviewDtos;
import com.socioconnect.review.ReviewRepository;
import com.socioconnect.review.ReviewService;
import com.socioconnect.safety.EmergencyContact;
import com.socioconnect.safety.EmergencyContactRepository;
import com.socioconnect.safety.SafetyController;
import com.socioconnect.safety.SafetyService;
import com.socioconnect.safety.SosAlertRepository;
import com.socioconnect.safety.UserBlock;
import com.socioconnect.safety.UserBlockRepository;
import com.socioconnect.safety.UserReportRepository;
import com.socioconnect.skip.SkipController;
import com.socioconnect.skip.SkipService;
import com.socioconnect.skip.SkippedProfileRepository;
import com.socioconnect.trust.SentimentResult;
import com.socioconnect.trust.SentimentService;
import com.socioconnect.trust.TrustScoreService;
import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;
import com.socioconnect.verification.FaceVerificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class FinalSecurityAndJourneysTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private EmailVerificationTokenRepository otpTokenRepository;
    @Mock
    private EmailService emailService;
    @Mock
    private FaceVerificationService faceVerificationService;
    @Mock
    private CurrentUserService currentUserService;
    @Mock
    private SkippedProfileRepository skippedProfileRepository;
    @Mock
    private MatchRepository matchRepository;
    @Mock
    private ConnectionRepository connectionRepository;
    @Mock
    private UserBlockRepository userBlockRepository;
    @Mock
    private CompatibilityService compatibilityService;
    @Mock
    private MessageRepository messageRepository;
    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private MeetupFeedbackRepository meetupFeedbackRepository;
    @Mock
    private SentimentService sentimentService;
    @Mock
    private EmergencyContactRepository emergencyContactRepository;
    @Mock
    private SosAlertRepository sosAlertRepository;
    @Mock
    private UserReportRepository userReportRepository;
    @Mock
    private MeetupRepository meetupRepository;

    private User alice;
    private User bob;
    private User charlie;

    @BeforeEach
    void setUp() {
        alice = makeUser(1L, "Asha Rao", "asha@example.com", "Female");
        bob = makeUser(2L, "Meera Nair", "meera@example.com", "Female");
        charlie = makeUser(3L, "Rohan Verma", "rohan@example.com", "Male");
    }

    private User makeUser(Long id, String name, String email, String gender) {
        User u = new User();
        u.setId(id);
        u.setFullName(name);
        u.setEmail(email);
        u.setGender(gender);
        u.setAge(25);
        u.setCity("Hyderabad");
        u.setLatitude(17.38);
        u.setLongitude(78.48);
        u.setBio("Hello");
        u.setProfileImageUrl("/api/files/profile-photos/u" + id + ".jpg");
        u.setInterests(Set.of("Hiking", "Coffee"));
        u.setProfileCompleted(true);
        u.setVerified(true);
        u.setFaceVerified(false);
        ReflectionTestUtils.setField(u, "createdAt", LocalDateTime.now().minusDays(2));
        return u;
    }

    @Test
    void jwtAndEmailOtpAuthFlowEnforcesVerificationBeforeLogin() throws Exception {
        JwtService jwtService = new JwtService();
        ReflectionTestUtils.setField(
                jwtService,
                "jwtSecret",
                "c29jaW9jb25uZWN0LWp3dC1zZWNyZXQtdGVzdC1rZXktbXVzdC1iZS1hdC1sZWFzdC0zMi1ieXRlcw=="
        );
        ReflectionTestUtils.setField(jwtService, "jwtExpirationMs", 60000L);
        String token = jwtService.generateToken("asha@example.com");
        assertEquals("asha@example.com", jwtService.extractEmail(token));
        assertTrue(jwtService.isTokenValid(token, "asha@example.com"));
        assertFalse(jwtService.isTokenValid(token, "other@example.com"));

        PasswordEncoder encoder = new BCryptPasswordEncoder();
        alice.setPasswordHash(encoder.encode("pass1234"));
        alice.setVerified(false);

        AuthService authService = new AuthService(
                userRepository,
                encoder,
                jwtService,
                new EmailVerificationService(otpTokenRepository, userRepository, emailService),
                faceVerificationService
        );
        when(userRepository.findByEmail("asha@example.com")).thenReturn(Optional.of(alice));

        assertThrows(IllegalArgumentException.class,
                () -> authService.login(new AuthDtos.LoginRequest("asha@example.com", "pass1234")));

        byte[] otpHash = MessageDigest.getInstance("SHA-256").digest("123456".getBytes(StandardCharsets.UTF_8));
        EmailVerificationToken otpRecord = new EmailVerificationToken();
        otpRecord.setUserId(1L);
        otpRecord.setTokenHash(HexFormat.of().formatHex(otpHash));
        otpRecord.setExpiresAt(LocalDateTime.now().plusMinutes(5));
        otpRecord.setAttempts(0);

        when(otpTokenRepository.findFirstByUserIdOrderByCreatedAtDesc(1L)).thenReturn(Optional.of(otpRecord));
        EmailVerificationService evs = new EmailVerificationService(otpTokenRepository, userRepository, emailService);
        evs.verifyOtp("asha@example.com", "123456");

        assertTrue(alice.getVerified());
        AuthDtos.AuthResponse loginRes = authService.login(new AuthDtos.LoginRequest("asha@example.com", "pass1234"));
        assertNotNull(loginRes.token());
        assertTrue(loginRes.profileCompleted());
    }

    @Test
    void skipControllerAndLegacyMatchingControllerAreSecured() throws Exception {
        Class<?> legacyClass = Class.forName("com.socioconnect.matching.MatchingController");
        assertNull(legacyClass.getAnnotation(RestController.class));
        assertNull(legacyClass.getAnnotation(RequestMapping.class));

        SkipService skipService = new SkipService(skippedProfileRepository, userRepository, currentUserService);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(new SkipController(skipService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        when(currentUserService.getCurrentUser()).thenReturn(alice);
        when(userRepository.findById(2L)).thenReturn(Optional.of(bob));
        when(skippedProfileRepository.existsByUserIdAndSkippedUserId(1L, 2L)).thenReturn(false);

        mockMvc.perform(post("/api/skips/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Profile skipped."));

        mockMvc.perform(post("/api/skips/1"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(delete("/api/skips/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Skip removed."));
        verify(skippedProfileRepository, times(1)).deleteByUserIdAndSkippedUserId(1L, 2L);
    }

    @Test
    void discoveryAndConnectionEnforceBlocksSkipsMatchesAndSameGenderFiltering() {
        DiscoveryService discoveryService = new DiscoveryService(
                userRepository,
                currentUserService,
                compatibilityService,
                skippedProfileRepository,
                matchRepository,
                connectionRepository,
                userBlockRepository
        );
        User incomplete = makeUser(4L, "Incomplete", "inc@example.com", "Female");
        incomplete.setProfileCompleted(false);

        when(currentUserService.getCurrentUser()).thenReturn(alice);
        when(userRepository.findAll()).thenReturn(List.of(alice, bob, charlie, incomplete));
        when(userBlockRepository.isBlockedEitherDirection(eq(1L), any())).thenReturn(false);
        when(skippedProfileRepository.existsByUserIdAndSkippedUserId(eq(1L), any())).thenReturn(false);
        when(matchRepository.areMatched(eq(1L), any())).thenReturn(false);
        when(connectionRepository.existsBySenderIdAndReceiverIdOrSenderIdAndReceiverId(eq(1L), any(), any(), eq(1L)))
                .thenReturn(false);
        when(compatibilityService.calculate(eq(alice), any()))
                .thenReturn(new CompatibilityService.CompatibilityResult(85.0, 35.0, 25.0, 25.0, 2.0, Set.of("Hiking"), true, "Available now · 4:00 PM–7:00 PM"));

        List<DiscoveryDtos.DiscoveryProfileResponse> sameGender = discoveryService.discover(true, null);
        assertEquals(1, sameGender.size());
        assertEquals(2L, sameGender.get(0).id());

        // Block enforces restriction on connections and messages and reviews
        MatchService matchService = new MatchService(matchRepository, currentUserService, userBlockRepository);
        ConnectionService connectionService = new ConnectionService(
                connectionRepository, userRepository, currentUserService, matchService, userBlockRepository
        );
        when(userRepository.findById(3L)).thenReturn(Optional.of(charlie));
        when(userBlockRepository.isBlockedEitherDirection(1L, 3L)).thenReturn(true);
        assertThrows(ForbiddenException.class, () -> connectionService.sendRequest(3L));

        // Non-recipient cannot accept another user's request
        ConnectionRequest pending = new ConnectionRequest(charlie, bob);
        ReflectionTestUtils.setField(pending, "id", 77L);
        when(connectionRepository.findById(77L)).thenReturn(Optional.of(pending));
        assertThrows(ForbiddenException.class, () -> connectionService.acceptRequest(77L));

        // Messaging blocked user fails even if they had a match
        MessageService messageService = new MessageService(
                messageRepository, userRepository, matchRepository, currentUserService, userBlockRepository
        );
        assertThrows(ForbiddenException.class,
                () -> messageService.sendMessage(3L, new MessageDtos.SendMessageRequest("Hi")));
    }

    @Test
    void trustScoreNewUserBadgeAndSafeEmergencyContactDeletionBehaveCorrectly() throws Exception {
        // New user badge lifecycle
        assertTrue(alice.isNewUser());
        alice.setCompletedMeetupsCount(2);
        assertFalse(alice.isNewUser());

        bob.setReviewCount(3);
        assertFalse(bob.isNewUser());

        ReflectionTestUtils.setField(charlie, "createdAt", LocalDateTime.now().minusDays(20));
        assertFalse(charlie.isNewUser());

        // Trust score bounds and calculation
        TrustScoreService trustScoreService = new TrustScoreService(reviewRepository, meetupFeedbackRepository, userRepository);
        Review rev = new Review(alice, bob, 5, "Great meetup");
        rev.setSentimentScore(0.8);
        MeetupFeedback fb = new MeetupFeedback();
        fb.setWasSuccessful(true);

        when(userRepository.findById(2L)).thenReturn(Optional.of(bob));
        when(reviewRepository.findByReviewedUserIdOrderByCreatedAtDesc(2L)).thenReturn(List.of(rev));
        when(meetupFeedbackRepository.findByReviewedUserIdOrderByCreatedAtDesc(2L)).thenReturn(List.of(fb));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        trustScoreService.recalculateTrustScore(2L);
        assertTrue(bob.getTrustScore() > 50.0 && bob.getTrustScore() <= 100.0);
        assertEquals(5.0, bob.getAverageRating());
        assertEquals(1, bob.getReviewCount());

        // Emergency contact deletion blocked during active/upcoming meetup, allowed otherwise
        SafetyService safetyService = new SafetyService(
                emergencyContactRepository,
                sosAlertRepository,
                userBlockRepository,
                userReportRepository,
                meetupRepository,
                userRepository,
                matchRepository,
                connectionRepository,
                currentUserService,
                emailService,
                "MOCK"
        );
        MockMvc safetyMvc = MockMvcBuilders.standaloneSetup(new SafetyController(safetyService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        EmergencyContact ec = new EmergencyContact();
        ec.setUser(alice);
        ec.setContactName("Priya");
        ec.setRelationship("Sister");
        ec.setPhoneNumber("+919876543210");

        Meetup upcomingAccepted = new Meetup();
        upcomingAccepted.setProposer(alice);
        upcomingAccepted.setRecipient(bob);
        upcomingAccepted.setMeetupDatetime(LocalDateTime.now().plusHours(2));
        upcomingAccepted.setStatus(MeetupStatus.ACCEPTED);

        when(currentUserService.getCurrentUser()).thenReturn(alice);
        when(emergencyContactRepository.findByUserId(1L)).thenReturn(Optional.of(ec));
        when(meetupRepository.findAllForUser(1L)).thenReturn(List.of(upcomingAccepted));

        safetyMvc.perform(delete("/api/safety/emergency-contact"))
                .andExpect(status().isBadRequest());
        verify(emergencyContactRepository, never()).delete(any());

        when(meetupRepository.findAllForUser(1L)).thenReturn(List.of());
        safetyMvc.perform(delete("/api/safety/emergency-contact"))
                .andExpect(status().isOk());
        verify(emergencyContactRepository, times(1)).delete(ec);

        // Blocking cancels active/pending meetups and removes match
        Meetup pendingMeetup = new Meetup();
        pendingMeetup.setProposer(alice);
        pendingMeetup.setRecipient(charlie);
        pendingMeetup.setStatus(MeetupStatus.PENDING);

        Match match = new Match(alice, charlie);
        when(userRepository.findById(3L)).thenReturn(Optional.of(charlie));
        when(userBlockRepository.existsByBlockerIdAndBlockedId(1L, 3L)).thenReturn(false);
        when(userBlockRepository.save(any(UserBlock.class))).thenAnswer(inv -> inv.getArgument(0));
        when(matchRepository.findByUser1IdAndUser2Id(1L, 3L)).thenReturn(Optional.of(match));
        when(meetupRepository.findBetweenUsers(1L, 3L)).thenReturn(List.of(pendingMeetup));

        safetyService.blockUser(3L);
        verify(matchRepository, times(1)).delete(match);
        assertEquals(MeetupStatus.CANCELLED, pendingMeetup.getStatus());
    }
}
