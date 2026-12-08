package com.socioconnect.safety;

import com.socioconnect.auth.EmailService;
import com.socioconnect.common.CurrentUserService;
import com.socioconnect.connection.ConnectionRepository;
import com.socioconnect.match.MatchRepository;
import com.socioconnect.meetup.Meetup;
import com.socioconnect.meetup.MeetupRepository;
import com.socioconnect.meetup.MeetupFeedbackRepository;
import com.socioconnect.meetup.MeetupStatus;
import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SafetyServiceSosTest {

    @Mock
    private EmergencyContactRepository emergencyContactRepository;
    @Mock
    private SosAlertRepository sosAlertRepository;
    @Mock
    private UserBlockRepository userBlockRepository;
    @Mock
    private UserReportRepository userReportRepository;
    @Mock
    private MeetupRepository meetupRepository;
    @Mock
    private MeetupFeedbackRepository meetupFeedbackRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private MatchRepository matchRepository;
    @Mock
    private ConnectionRepository connectionRepository;
    @Mock
    private CurrentUserService currentUserService;
    @Mock
    private EmailService emailService;
    @Mock
    private TwilioSmsService twilioSmsService;

    private User proposer;
    private User companion;
    private Meetup activeMeetup;
    private EmergencyContact contact;

    @BeforeEach
    void setUp() {
        proposer = new User();
        proposer.setId(1L);
        proposer.setFullName("Asha Rao");

        companion = new User();
        companion.setId(2L);
        companion.setFullName("Meera Nair");

        activeMeetup = new Meetup();
        activeMeetup.setProposer(proposer);
        activeMeetup.setRecipient(companion);
        activeMeetup.setMeetupDatetime(LocalDateTime.now().minusSeconds(1));
        activeMeetup.setLocation("Jubilee Cafe");
        activeMeetup.setStatus(MeetupStatus.ACCEPTED);

        contact = new EmergencyContact();
        contact.setUser(proposer);
        contact.setContactName("Priya Rao");
        contact.setRelationship("Sister");
        contact.setPhoneNumber("+919876543210");
        contact.setContactEmail("priya@example.com");

        lenient().when(currentUserService.getCurrentUser()).thenReturn(proposer);
        lenient().when(meetupRepository.findById(42L)).thenReturn(Optional.of(activeMeetup));
        lenient().when(emergencyContactRepository.findByUserId(1L)).thenReturn(Optional.of(contact));
        lenient().when(sosAlertRepository.findFirstByMeetupIdAndTriggeredByUserIdOrderByCreatedAtDesc(42L, 1L))
                .thenReturn(Optional.empty());
        lenient().when(sosAlertRepository.save(any(SosAlert.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    private SafetyService createService(String mode) {
        SafetyService service = new SafetyService(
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
                mode
        );
        service.setMeetupFeedbackRepository(meetupFeedbackRepository);
        return service;
    }

    private SafetyService createService(String mode, TwilioSmsService twilio) {
        SafetyService service = new SafetyService(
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
                twilio,
                mode
        );
        service.setMeetupFeedbackRepository(meetupFeedbackRepository);
        return service;
    }

    @Test
    void meetupSosIsUnavailableOutsideActiveWindowAndAvailableWithinWindow() {
        SafetyService service = createService("MOCK");

        activeMeetup.setMeetupDatetime(LocalDateTime.now().plusMinutes(31));
        assertFalse(service.isMeetupActive(activeMeetup), "SOS must not appear before the active window opens");

        activeMeetup.setMeetupDatetime(LocalDateTime.now().minusMinutes(20));
        assertTrue(service.isMeetupActive(activeMeetup), "SOS should be available inside the active meetup window");
    }

    @Test
    void meetupSosRemainsActiveForCompletedMeetupWithinWindow() {
        SafetyService service = createService("MOCK");
        activeMeetup.setStatus(MeetupStatus.COMPLETED);
        activeMeetup.setMeetupDatetime(LocalDateTime.now().minusMinutes(20));

        assertTrue(service.isMeetupActive(activeMeetup));

        SafetyDtos.SosAlertResponse res = service.triggerSos(42L, null);

        assertEquals("MOCK_RECORDED", res.deliveryStatus());
        assertEquals("MOCK", res.deliveryMode());
        assertTrue(res.testMode());
    }

    @Test
    void mockModeDoesNotSendRealEmailsAndMarksResponseAsMock() {
        SafetyService service = createService("MOCK");
        var req = new SafetyDtos.TriggerSosRequest(17.42, 78.44, 12.0, null);

        SafetyDtos.SosAlertResponse res = service.triggerSos(42L, req);

        verifyNoInteractions(emailService);
        assertEquals("MOCK_RECORDED", res.deliveryStatus());
        assertEquals("MOCK", res.deliveryMode());
        assertTrue(res.testMode());
        assertTrue(res.deliveryDetails().contains("MOCK MODE"));
    }

    @Test
    void unrecognizedModeFallsBackSafelyToMockWithoutSendingEmails() {
        SafetyService service = createService("INVALID_MODE");

        SafetyDtos.SosAlertResponse res = service.triggerSos(42L, null);

        verifyNoInteractions(emailService);
        assertEquals("MOCK_RECORDED", res.deliveryStatus());
        assertEquals("MOCK", res.deliveryMode());
        assertTrue(res.testMode());
    }

    @Test
    void liveModeSendsEmailOnlyWhenExplicitlyConfigured() {
        SafetyService service = createService("LIVE");
        var req = new SafetyDtos.TriggerSosRequest(17.42, 78.44, 12.0, null);

        SafetyDtos.SosAlertResponse res = service.triggerSos(42L, req);

        verify(emailService, times(1))
                .sendSosAlertEmail(eq("priya@example.com"), eq("Priya Rao"), eq("Asha Rao"), anyString());
        assertEquals("PARTIAL", res.deliveryStatus());
        assertTrue(res.deliveryDetails().contains("SMS not sent"));
        assertEquals("LIVE", res.deliveryMode());
        assertFalse(res.testMode());
    }

    @Test
    void liveModeWithEmailFailureReportsFailedStatus() {
        doThrow(new RuntimeException("SMTP unreachable"))
                .when(emailService)
                .sendSosAlertEmail(anyString(), anyString(), anyString(), anyString());

        SafetyService service = createService("LIVE");
        SafetyDtos.SosAlertResponse res = service.triggerSos(42L, null);

        assertEquals("FAILED", res.deliveryStatus());
        assertEquals("LIVE", res.deliveryMode());
        assertFalse(res.testMode());
    }

    @Test
    void standaloneSosCanBeTriggeredWithoutMeetupAndIsRecordedInMockMode() {
        SafetyService service = createService("MOCK");
        var req = new SafetyDtos.TriggerSosRequest(null, null, null, "Permission denied");

        SafetyDtos.SosAlertResponse res = service.triggerStandaloneSos(req);

        verify(sosAlertRepository).save(argThat(alert ->
                alert.getMeetupId() == null
                        && alert.getTriggeredByUser().getId().equals(1L)
                        && alert.getMessage().contains("SOCIOCONNECT EMERGENCY SOS")
        ));
        verifyNoInteractions(emailService);
        assertEquals("MOCK_RECORDED", res.deliveryStatus());
        assertNull(res.meetupId());
        assertTrue(res.testMode());
    }

    @Test
    void liveModeWithoutContactEmailReportsFailedStatus() {
        contact.setContactEmail(null);
        SafetyService service = createService("LIVE");

        SafetyDtos.SosAlertResponse res = service.triggerSos(42L, null);

        verifyNoInteractions(emailService);
        assertEquals("FAILED", res.deliveryStatus());
        assertEquals("LIVE", res.deliveryMode());
        assertFalse(res.testMode());
    }

    @Test
    void liveModeSendsSmsToEmergencyContactsWithLocationAndDisclaimer() {
        when(twilioSmsService.isConfigured()).thenReturn(true);
        contact.setContactEmail(null);
        contact.setSecondaryContactName("Arun Rao");
        contact.setSecondaryRelationship("Brother");
        contact.setSecondaryPhoneNumber("+919876543211");
        contact.setSecondaryEmail(null);
        SafetyService service = createService("LIVE", twilioSmsService);
        var req = new SafetyDtos.TriggerSosRequest(19.0760, 72.8777, 8.0, null);

        SafetyDtos.SosAlertResponse res = service.triggerSos(42L, req);

        ArgumentCaptor<String> toCaptor = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<String> messageCaptor = ArgumentCaptor.forClass(String.class);
        verify(twilioSmsService, times(2)).sendSms(toCaptor.capture(), messageCaptor.capture());
        assertEquals(java.util.List.of("+919876543210", "+919876543211"), toCaptor.getAllValues());
        for (String message : messageCaptor.getAllValues()) {
            assertTrue(message.contains("https://maps.google.com/?q=19.076000,72.877700"));
            assertTrue(message.contains("not a replacement for local emergency services"));
        }
        verifyNoInteractions(emailService);
        assertEquals("SENT", res.deliveryStatus());
        assertEquals("LIVE", res.deliveryMode());
        assertFalse(res.testMode());
        assertFalse(res.duplicatePrevented());
    }

    @Test
    void liveModeWithoutTwilioConfiguredReportsSafeSmsStatus() {
        when(twilioSmsService.isConfigured()).thenReturn(false);
        SafetyService service = createService("LIVE", twilioSmsService);
        var req = new SafetyDtos.TriggerSosRequest(17.42, 78.44, 12.0, null);

        SafetyDtos.SosAlertResponse res = service.triggerSos(42L, req);

        verify(twilioSmsService, never()).sendSms(anyString(), anyString());
        verify(emailService, times(1))
                .sendSosAlertEmail(eq("priya@example.com"), eq("Priya Rao"), eq("Asha Rao"), anyString());
        assertEquals("PARTIAL", res.deliveryStatus());
        assertTrue(res.deliveryDetails().contains("SMS not sent"));
        assertTrue(res.deliveryDetails().contains("Twilio credentials are not configured"));
        assertFalse(res.testMode());
    }

    @Test
    void liveModeHandlesTwilioFailureSafely() {
        when(twilioSmsService.isConfigured()).thenReturn(true);
        doThrow(new IllegalStateException("Twilio rejected HTTP 400"))
                .when(twilioSmsService).sendSms(anyString(), anyString());
        contact.setContactEmail(null);
        SafetyService service = createService("LIVE", twilioSmsService);

        SafetyDtos.SosAlertResponse res = service.triggerSos(42L, null);

        assertEquals("FAILED", res.deliveryStatus());
        assertTrue(res.deliveryDetails().contains("SMS failed"));
        assertTrue(res.deliveryDetails().contains("Twilio rejected HTTP 400"));
        assertEquals("LIVE", res.deliveryMode());
        assertFalse(res.testMode());
    }

    @Test
    void repeatedSosWithinWindowReturnsDuplicateWithoutResending() {
        SosAlert recent = new SosAlert();
        recent.setMeetupId(42L);
        recent.setTriggeredByUser(proposer);
        recent.setMessage("previous alert");
        recent.setDeliveryStatus("SENT");
        recent.setTestMode(false);
        ReflectionTestUtils.setField(recent, "createdAt", LocalDateTime.now());
        when(sosAlertRepository.findFirstByMeetupIdAndTriggeredByUserIdOrderByCreatedAtDesc(42L, 1L))
                .thenReturn(Optional.of(recent));

        SafetyService service = createService("LIVE", twilioSmsService);

        SafetyDtos.SosAlertResponse res = service.triggerSos(42L, null);

        assertTrue(res.duplicatePrevented());
        assertEquals("SENT", res.deliveryStatus());
        assertEquals("LIVE", res.deliveryMode());
        assertFalse(res.testMode());
        verify(sosAlertRepository, never()).save(any(SosAlert.class));
        verify(twilioSmsService, never()).sendSms(anyString(), anyString());
        verifyNoInteractions(emailService);
    }

    @Test
    void emergencyContactRejectsPhoneWithoutCountryCode() {
        SafetyService service = createService("MOCK");
        var req = new SafetyDtos.EmergencyContactRequest(
                "Asha Friend", "Friend", "9876543210", null, null, null, null, null);

        assertThrows(com.socioconnect.exception.BadRequestException.class,
                () -> service.saveMyEmergencyContact(req));
    }

    @Test
    void reportUserSubmitsValidReportForAuthenticatedReporter() {
        SafetyService service = createService("MOCK");
        when(userRepository.findById(2L)).thenReturn(Optional.of(companion));
        when(userReportRepository.save(any(UserReport.class))).thenAnswer(inv -> inv.getArgument(0));

        SafetyDtos.ReportResponse res = service.reportUser(
                2L,
                new SafetyDtos.ReportUserRequest("harassment", "  repeated unwanted messages  ")
        );

        assertNotNull(res);
        assertTrue(res.message().contains("submitted"));
        ArgumentCaptor<UserReport> captor = ArgumentCaptor.forClass(UserReport.class);
        verify(userReportRepository).save(captor.capture());
        UserReport saved = captor.getValue();
        assertSame(proposer, saved.getReporter());
        assertSame(companion, saved.getReportedUser());
        assertEquals("HARASSMENT", saved.getCategory());
        assertEquals("repeated unwanted messages", saved.getExplanation());
        assertEquals(UserReport.Status.OPEN, saved.getStatus());
    }

    @Test
    void reportUserRejectsMissingOrInvalidCategory() {
        SafetyService service = createService("MOCK");
        when(userRepository.findById(2L)).thenReturn(Optional.of(companion));

        assertThrows(com.socioconnect.exception.BadRequestException.class,
                () -> service.reportUser(2L, null));
        assertThrows(com.socioconnect.exception.BadRequestException.class,
                () -> service.reportUser(2L, new SafetyDtos.ReportUserRequest(" ", null)));
        assertThrows(com.socioconnect.exception.BadRequestException.class,
                () -> service.reportUser(2L, new SafetyDtos.ReportUserRequest("NOT_A_CATEGORY", null)));
        verify(userReportRepository, never()).save(any(UserReport.class));
    }

    @Test
    void reportUserRejectsSelfAndMissingTarget() {
        SafetyService service = createService("MOCK");

        assertThrows(com.socioconnect.exception.BadRequestException.class,
                () -> service.reportUser(1L, new SafetyDtos.ReportUserRequest("SPAM", null)));

        when(userRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(com.socioconnect.exception.ResourceNotFoundException.class,
                () -> service.reportUser(99L, new SafetyDtos.ReportUserRequest("SPAM", null)));
        verify(userReportRepository, never()).save(any(UserReport.class));
    }

    @Test
    void reportUserRequiresAuthenticatedReporterAndNeverSaves() {
        SafetyService service = createService("MOCK");
        when(currentUserService.getCurrentUser())
                .thenThrow(new IllegalStateException("User is not authenticated"));

        assertThrows(IllegalStateException.class,
                () -> service.reportUser(2L, new SafetyDtos.ReportUserRequest("SPAM", null)));
        verify(userReportRepository, never()).save(any(UserReport.class));
    }
}
