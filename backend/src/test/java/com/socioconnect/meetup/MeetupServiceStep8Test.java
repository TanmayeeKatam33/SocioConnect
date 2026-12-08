package com.socioconnect.meetup;

import com.socioconnect.auth.EmailService;
import com.socioconnect.common.CurrentUserService;
import com.socioconnect.connection.ConnectionRepository;
import com.socioconnect.exception.BadRequestException;
import com.socioconnect.exception.ForbiddenException;
import com.socioconnect.match.MatchRepository;
import com.socioconnect.message.Message;
import com.socioconnect.message.MessageRepository;
import com.socioconnect.review.Review;
import com.socioconnect.review.ReviewRepository;
import com.socioconnect.safety.EmergencyContact;
import com.socioconnect.safety.EmergencyContactRepository;
import com.socioconnect.safety.SafetyDtos;
import com.socioconnect.safety.SafetyService;
import com.socioconnect.safety.SosAlert;
import com.socioconnect.safety.SosAlertRepository;
import com.socioconnect.safety.UserBlockRepository;
import com.socioconnect.safety.UserReportRepository;
import com.socioconnect.trust.SentimentResult;
import com.socioconnect.trust.SentimentService;
import com.socioconnect.trust.TrustScoreService;
import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MeetupServiceStep8Test {

    @Mock
    private MeetupRepository meetupRepository;
    @Mock
    private MeetupFeedbackRepository meetupFeedbackRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private MatchRepository matchRepository;
    @Mock
    private MessageRepository messageRepository;
    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private SentimentService sentimentService;
    @Mock
    private TrustScoreService trustScoreService;
    @Mock
    private CurrentUserService currentUserService;

    @Mock
    private EmergencyContactRepository emergencyContactRepository;
    @Mock
    private SosAlertRepository sosAlertRepository;
    @Mock
    private UserBlockRepository userBlockRepository;
    @Mock
    private UserReportRepository userReportRepository;
    @Mock
    private ConnectionRepository connectionRepository;
    @Mock
    private EmailService emailService;

    private SafetyService safetyService;
    private MeetupService meetupService;

    private User proposer;
    private User recipient;
    private User outsider;
    private Meetup activePastStartMeetup;

    @BeforeEach
    void setUp() {
        safetyService = new SafetyService(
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

        meetupService = new MeetupService(
                meetupRepository,
                meetupFeedbackRepository,
                userRepository,
                matchRepository,
                messageRepository,
                reviewRepository,
                sentimentService,
                trustScoreService,
                safetyService,
                currentUserService
        );

        proposer = new User();
        proposer.setId(1L);
        proposer.setFullName("Asha Rao");
        proposer.setVerified(true);
        proposer.setTrustScore(85.0);
        proposer.setCompletedMeetupsCount(1);

        recipient = new User();
        recipient.setId(2L);
        recipient.setFullName("Meera Nair");
        recipient.setVerified(true);
        recipient.setTrustScore(90.0);
        recipient.setCompletedMeetupsCount(2);

        outsider = new User();
        outsider.setId(3L);
        outsider.setFullName("Riya Sen");

        activePastStartMeetup = new Meetup();
        ReflectionTestUtils.setField(activePastStartMeetup, "id", 10L);
        activePastStartMeetup.setProposer(proposer);
        activePastStartMeetup.setRecipient(recipient);
        activePastStartMeetup.setMeetupDatetime(LocalDateTime.now().minusMinutes(20));
        activePastStartMeetup.setLocation("Blue Tokai Coffee");
        activePastStartMeetup.setStatus(MeetupStatus.ACCEPTED);
    }

    @Test
    void proposeMeetupRejectsPastDateTimeAndPreservesLocalFutureDateTime() {
        when(currentUserService.getCurrentUser()).thenReturn(proposer);
        when(userRepository.findById(2L)).thenReturn(Optional.of(recipient));
        when(userBlockRepository.isBlockedEitherDirection(1L, 2L)).thenReturn(false);
        when(matchRepository.areMatched(1L, 2L)).thenReturn(true);
        when(emergencyContactRepository.existsByUserId(1L)).thenReturn(true);

        LocalDateTime past = LocalDateTime.now().minusMinutes(10);
        var pastReq = new MeetupDtos.CreateMeetupRequest(
                past.toLocalDate().format(DateTimeFormatter.ISO_LOCAL_DATE),
                past.toLocalTime().format(DateTimeFormatter.ofPattern("HH:mm")),
                "Cafe",
                null
        );
        assertThrows(BadRequestException.class, () -> meetupService.proposeMeetup(2L, pastReq));

        LocalDateTime future = LocalDateTime.now().plusHours(3).withSecond(0).withNano(0);
        String expectedDate = future.toLocalDate().format(DateTimeFormatter.ISO_LOCAL_DATE);
        String expectedTime = future.toLocalTime().format(DateTimeFormatter.ofPattern("HH:mm"));
        var futureReq = new MeetupDtos.CreateMeetupRequest(expectedDate, expectedTime, "Cafe", "Coffee");

        when(meetupRepository.save(any(Meetup.class))).thenAnswer(inv -> {
            Meetup m = inv.getArgument(0);
            ReflectionTestUtils.setField(m, "id", 55L);
            return m;
        });
        when(messageRepository.save(any(Message.class))).thenAnswer(inv -> inv.getArgument(0));
        when(meetupFeedbackRepository.findByMeetupId(55L)).thenReturn(List.of());

        MeetupDtos.MeetupResponse response = meetupService.proposeMeetup(2L, futureReq);
        assertEquals(expectedDate, response.meetupDate());
        assertEquals(expectedTime, response.meetupTime());
        assertEquals(LocalDateTime.of(future.toLocalDate(), future.toLocalTime()), response.meetupDatetime());
    }

    @Test
    void singleParticipantFeedbackLeavesAcceptedAndKeepsActiveForOtherParticipant() {
        when(currentUserService.getCurrentUser()).thenReturn(proposer);
        when(meetupRepository.findById(10L)).thenReturn(Optional.of(activePastStartMeetup));
        when(meetupFeedbackRepository.existsByMeetupIdAndReviewerId(10L, 1L))
                .thenReturn(false)
                .thenReturn(true);
        when(meetupFeedbackRepository.existsByMeetupIdAndReviewerId(10L, 2L)).thenReturn(false);
        when(reviewRepository.existsByMeetupIdAndReviewerId(10L, 1L)).thenReturn(false);
        when(sentimentService.analyze("Great chat")).thenReturn(new SentimentResult("POSITIVE", 0.9));
        when(reviewRepository.save(any(Review.class))).thenAnswer(inv -> inv.getArgument(0));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        when(meetupFeedbackRepository.save(any(MeetupFeedback.class))).thenAnswer(inv -> {
            MeetupFeedback fb = inv.getArgument(0);
            ReflectionTestUtils.setField(fb, "id", 101L);
            return fb;
        });

        var req = new MeetupDtos.MeetupFeedbackRequest(true, 5, "Great chat", null, null);
        MeetupDtos.MeetupFeedbackResponse feedbackRes = meetupService.submitFeedback(10L, req);

        assertEquals(101L, feedbackRes.id());
        assertEquals(MeetupStatus.ACCEPTED, activePastStartMeetup.getStatus());
        verify(meetupRepository, never()).save(any(Meetup.class));

        MeetupFeedback proposerFeedback = new MeetupFeedback();
        proposerFeedback.setMeetup(activePastStartMeetup);
        proposerFeedback.setReviewer(proposer);
        proposerFeedback.setReviewedUser(recipient);
        proposerFeedback.setWasSuccessful(true);

        when(meetupRepository.findAllForUser(1L)).thenReturn(List.of(activePastStartMeetup));
        when(meetupRepository.findAllForUser(2L)).thenReturn(List.of(activePastStartMeetup));
        when(meetupFeedbackRepository.findByMeetupId(10L)).thenReturn(List.of(proposerFeedback));
        when(emergencyContactRepository.existsByUserId(1L)).thenReturn(true);
        when(emergencyContactRepository.existsByUserId(2L)).thenReturn(true);

        List<MeetupDtos.MeetupResponse> proposerView = meetupService.getMyMeetups();
        assertTrue(proposerView.get(0).isActive());
        assertTrue(proposerView.get(0).canTriggerSos());
        assertTrue(proposerView.get(0).myFeedbackSubmitted());
        assertFalse(proposerView.get(0).needsFeedback());
        assertFalse(proposerView.get(0).canCancel());

        when(currentUserService.getCurrentUser()).thenReturn(recipient);
        List<MeetupDtos.MeetupResponse> recipientView = meetupService.getMyMeetups();
        assertEquals("ACCEPTED", recipientView.get(0).status());
        assertTrue(recipientView.get(0).isActive());
        assertTrue(recipientView.get(0).canTriggerSos());
        assertFalse(recipientView.get(0).myFeedbackSubmitted());
        assertTrue(recipientView.get(0).needsFeedback());
        assertFalse(recipientView.get(0).canCancel());

        assertThrows(BadRequestException.class, () -> meetupService.cancelMeetup(10L));
    }

    @Test
    void secondParticipantFeedbackCompletesMeetupAndPreventsDuplicateFeedbackOrReviews() {
        when(currentUserService.getCurrentUser()).thenReturn(recipient);
        when(meetupRepository.findById(10L)).thenReturn(Optional.of(activePastStartMeetup));
        when(meetupFeedbackRepository.existsByMeetupIdAndReviewerId(10L, 1L)).thenReturn(true);
        when(meetupFeedbackRepository.existsByMeetupIdAndReviewerId(10L, 2L))
                .thenReturn(false)
                .thenReturn(true);
        when(reviewRepository.existsByMeetupIdAndReviewerId(10L, 2L)).thenReturn(false);
        when(sentimentService.analyze("Very respectful")).thenReturn(new SentimentResult("POSITIVE", 0.8));
        when(reviewRepository.save(any(Review.class))).thenAnswer(inv -> inv.getArgument(0));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        when(meetupFeedbackRepository.save(any(MeetupFeedback.class))).thenAnswer(inv -> inv.getArgument(0));
        when(meetupRepository.save(any(Meetup.class))).thenAnswer(inv -> inv.getArgument(0));

        var req = new MeetupDtos.MeetupFeedbackRequest(true, 5, "Very respectful", null, null);
        meetupService.submitFeedback(10L, req);

        assertEquals(MeetupStatus.COMPLETED, activePastStartMeetup.getStatus());
        verify(meetupRepository, times(1)).save(activePastStartMeetup);

        // Repeat submission by same reviewer is rejected
        when(meetupFeedbackRepository.existsByMeetupIdAndReviewerId(10L, 2L)).thenReturn(true);
        assertThrows(BadRequestException.class, () -> meetupService.submitFeedback(10L, req));
        verify(reviewRepository, times(1)).save(any(Review.class));

        // Guard on reviewRepository duplicate check if feedback flag were false
        when(meetupFeedbackRepository.existsByMeetupIdAndReviewerId(10L, 2L)).thenReturn(false);
        when(reviewRepository.existsByMeetupIdAndReviewerId(10L, 2L)).thenReturn(true);
        assertThrows(BadRequestException.class, () -> meetupService.submitFeedback(10L, req));
    }

    @Test
    void sosRemainsAccessibleToBothParticipantsAcrossWindowEvenWhenCompleted() {
        activePastStartMeetup.setStatus(MeetupStatus.COMPLETED);
        assertTrue(safetyService.isMeetupActive(activePastStartMeetup));

        EmergencyContact recipientContact = new EmergencyContact();
        recipientContact.setUser(recipient);
        recipientContact.setContactName("Kiran Nair");
        recipientContact.setRelationship("Brother");
        recipientContact.setPhoneNumber("+919876543211");
        recipientContact.setContactEmail("kiran@example.com");

        when(currentUserService.getCurrentUser()).thenReturn(recipient);
        when(meetupRepository.findById(10L)).thenReturn(Optional.of(activePastStartMeetup));
        when(emergencyContactRepository.findByUserId(2L)).thenReturn(Optional.of(recipientContact));
        when(sosAlertRepository.findFirstByMeetupIdAndTriggeredByUserIdOrderByCreatedAtDesc(10L, 2L))
                .thenReturn(Optional.empty());
        when(sosAlertRepository.save(any(SosAlert.class))).thenAnswer(inv -> inv.getArgument(0));

        SafetyDtos.SosAlertResponse sosRes = safetyService.triggerSos(
                10L,
                new SafetyDtos.TriggerSosRequest(17.42, 78.44, 10.0, null)
        );

        assertEquals("MOCK_RECORDED", sosRes.deliveryStatus());
        assertEquals("MOCK", sosRes.deliveryMode());
        assertTrue(sosRes.testMode());
        verifyNoInteractions(emailService);

        // Outside the [-30m, +4h] active window SOS is blocked
        activePastStartMeetup.setMeetupDatetime(LocalDateTime.now().minusHours(5));
        assertFalse(safetyService.isMeetupActive(activePastStartMeetup));
        assertThrows(BadRequestException.class, () -> safetyService.triggerSos(10L, null));

        // Non-participant is forbidden
        activePastStartMeetup.setMeetupDatetime(LocalDateTime.now().minusMinutes(20));
        when(currentUserService.getCurrentUser()).thenReturn(outsider);
        assertThrows(ForbiddenException.class, () -> safetyService.triggerSos(10L, null));
    }
}
