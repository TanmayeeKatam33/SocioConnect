package com.socioconnect.safety;

import com.socioconnect.auth.EmailService;
import com.socioconnect.common.CurrentUserService;
import com.socioconnect.connection.ConnectionRepository;
import com.socioconnect.connection.ConnectionStatus;
import com.socioconnect.exception.BadRequestException;
import com.socioconnect.exception.ForbiddenException;
import com.socioconnect.exception.ResourceNotFoundException;
import com.socioconnect.match.MatchRepository;
import com.socioconnect.meetup.Meetup;
import com.socioconnect.meetup.MeetupRepository;
import com.socioconnect.meetup.MeetupFeedbackRepository;
import com.socioconnect.meetup.MeetupStatus;
import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.ArrayList;
import java.util.regex.Pattern;

@Service
public class SafetyService {

    private static final Logger log = LoggerFactory.getLogger(SafetyService.class);
    private static final String MODE_MOCK = "MOCK";
    private static final String MODE_LIVE = "LIVE";
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final Set<String> REPORT_CATEGORIES = Set.of(
            "HARASSMENT",
            "INAPPROPRIATE_BEHAVIOR",
            "IMPERSONATION",
            "SPAM",
            "THREATS",
            "OTHER"
    );
    private static final DateTimeFormatter SOS_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final EmergencyContactRepository emergencyContactRepository;
    private final SosAlertRepository sosAlertRepository;
    private final UserBlockRepository userBlockRepository;
    private final UserReportRepository userReportRepository;
    private final MeetupRepository meetupRepository;
    private MeetupFeedbackRepository meetupFeedbackRepository;
    private final UserRepository userRepository;
    private final MatchRepository matchRepository;
    private final ConnectionRepository connectionRepository;
    private final CurrentUserService currentUserService;
    private final EmailService emailService;
    private final TwilioSmsService twilioSmsService;
    private final String sosDeliveryMode;

    public SafetyService(
            EmergencyContactRepository emergencyContactRepository,
            SosAlertRepository sosAlertRepository,
            UserBlockRepository userBlockRepository,
            UserReportRepository userReportRepository,
            MeetupRepository meetupRepository,
            UserRepository userRepository,
            MatchRepository matchRepository,
            ConnectionRepository connectionRepository,
            CurrentUserService currentUserService,
            EmailService emailService
    ) {
        this(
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
                null,
                MODE_MOCK
        );
    }

    public SafetyService(
            EmergencyContactRepository emergencyContactRepository,
            SosAlertRepository sosAlertRepository,
            UserBlockRepository userBlockRepository,
            UserReportRepository userReportRepository,
            MeetupRepository meetupRepository,
            UserRepository userRepository,
            MatchRepository matchRepository,
            ConnectionRepository connectionRepository,
            CurrentUserService currentUserService,
            EmailService emailService,
            String sosDeliveryMode
    ) {
        this(
                emergencyContactRepository, sosAlertRepository, userBlockRepository, userReportRepository,
                meetupRepository, userRepository, matchRepository, connectionRepository,
                currentUserService, emailService, null, sosDeliveryMode
        );
    }

    @Autowired
    public SafetyService(
            EmergencyContactRepository emergencyContactRepository,
            SosAlertRepository sosAlertRepository,
            UserBlockRepository userBlockRepository,
            UserReportRepository userReportRepository,
            MeetupRepository meetupRepository,
            UserRepository userRepository,
            MatchRepository matchRepository,
            ConnectionRepository connectionRepository,
            CurrentUserService currentUserService,
            EmailService emailService,
            TwilioSmsService twilioSmsService,
            @Value("${app.safety.sos-delivery-mode:MOCK}") String sosDeliveryMode
    ) {
        this.emergencyContactRepository = emergencyContactRepository;
        this.sosAlertRepository = sosAlertRepository;
        this.userBlockRepository = userBlockRepository;
        this.userReportRepository = userReportRepository;
        this.meetupRepository = meetupRepository;
        this.userRepository = userRepository;
        this.matchRepository = matchRepository;
        this.connectionRepository = connectionRepository;
        this.currentUserService = currentUserService;
        this.emailService = emailService;
        this.twilioSmsService = twilioSmsService;
        this.sosDeliveryMode = normalizeSosMode(sosDeliveryMode);
    }

    @Autowired
    public void setMeetupFeedbackRepository(MeetupFeedbackRepository repository) {
        this.meetupFeedbackRepository = repository;
    }

    /* ---------------- Emergency Contacts ---------------- */

    public boolean hasEmergencyContact(Long userId) {
        return emergencyContactRepository.existsByUserId(userId);
    }

    @Transactional(readOnly = true)
    public SafetyDtos.EmergencyContactResponse getMyEmergencyContact() {
        User user = currentUserService.getCurrentUser();
        return emergencyContactRepository.findByUserId(user.getId())
                .map(ec -> new SafetyDtos.EmergencyContactResponse(
                        true,
                        ec.getContactName(),
                        ec.getRelationship(),
                        ec.getPhoneNumber(),
                        ec.getContactEmail(),
                        ec.getSecondaryContactName(),
                        ec.getSecondaryRelationship(),
                        ec.getSecondaryPhoneNumber(),
                        ec.getSecondaryEmail(),
                        ec.getUpdatedAt()
                ))
                .orElse(new SafetyDtos.EmergencyContactResponse(
                        false, null, null, null, null, null, null, null, null, null
                ));
    }

    @Transactional
    public SafetyDtos.EmergencyContactResponse saveMyEmergencyContact(SafetyDtos.EmergencyContactRequest req) {
        User user = currentUserService.getCurrentUser();

        if (req.contactName() == null || req.contactName().isBlank()) {
            throw new BadRequestException("Emergency contact name is required.");
        }
        if (req.relationship() == null || req.relationship().isBlank()) {
            throw new BadRequestException("Relationship is required.");
        }
        String phone = validatePhone(req.phoneNumber(), "Primary emergency phone number");
        String email = validateOptionalEmail(req.contactEmail(), "Primary emergency contact email");

        String secondaryPhone = null;
        if (req.secondaryPhoneNumber() != null && !req.secondaryPhoneNumber().isBlank()) {
            secondaryPhone = validatePhone(req.secondaryPhoneNumber(), "Secondary emergency phone number");
        }
        String secondaryEmail = validateOptionalEmail(req.secondaryEmail(), "Secondary emergency contact email");

        EmergencyContact contact = emergencyContactRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    EmergencyContact ec = new EmergencyContact();
                    ec.setUser(user);
                    return ec;
                });

        contact.setContactName(req.contactName().trim());
        contact.setRelationship(req.relationship().trim());
        contact.setPhoneNumber(phone);
        contact.setContactEmail(email);
        contact.setSecondaryContactName(blankToNull(req.secondaryContactName()));
        contact.setSecondaryRelationship(blankToNull(req.secondaryRelationship()));
        contact.setSecondaryPhoneNumber(secondaryPhone);
        contact.setSecondaryEmail(secondaryEmail);

        EmergencyContact saved = emergencyContactRepository.save(contact);

        return new SafetyDtos.EmergencyContactResponse(
                true,
                saved.getContactName(),
                saved.getRelationship(),
                saved.getPhoneNumber(),
                saved.getContactEmail(),
                saved.getSecondaryContactName(),
                saved.getSecondaryRelationship(),
                saved.getSecondaryPhoneNumber(),
                saved.getSecondaryEmail(),
                saved.getUpdatedAt()
        );
    }

    @Transactional
    public void deleteMyEmergencyContact() {
        User user = currentUserService.getCurrentUser();
        EmergencyContact contact = emergencyContactRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("No emergency contact found."));

        LocalDateTime now = LocalDateTime.now();
        List<Meetup> userMeetups = meetupRepository.findAllForUser(user.getId());

        boolean hasActiveOrUpcomingAccepted = userMeetups.stream().anyMatch(meetup ->
                meetup.getStatus() == MeetupStatus.ACCEPTED
                        && (isMeetupActive(meetup) || meetup.getMeetupDatetime().isAfter(now))
        );
        if (hasActiveOrUpcomingAccepted) {
            throw new BadRequestException(
                    "Cannot delete your emergency contact while you have an active or upcoming accepted meetup. Please update your contact details instead, or cancel the meetup first."
            );
        }

        boolean hasPendingMeetup = userMeetups.stream().anyMatch(meetup ->
                meetup.getStatus() == MeetupStatus.PENDING
        );
        if (hasPendingMeetup) {
            throw new BadRequestException(
                    "Cannot delete your emergency contact while you have a pending meetup invitation. Please decline or cancel the invitation first, or update your contact details instead."
            );
        }

        emergencyContactRepository.delete(contact);
    }

    /* ---------------- Active Meetup SOS ---------------- */

    public boolean isMeetupActive(Meetup meetup) {
        if (meetup == null
                || (meetup.getStatus() != MeetupStatus.ACCEPTED
                && meetup.getStatus() != MeetupStatus.COMPLETED)) {
            return false;
        }
        LocalDateTime scheduledStart = meetup.getMeetupDatetime();
        if (scheduledStart == null) {
            return false;
        }
        LocalDateTime now = LocalDateTime.now();
        return !now.isBefore(scheduledStart.minusMinutes(30))
                && !now.isAfter(scheduledStart.plusHours(4));
    }

    @Transactional
    public SafetyDtos.SosAlertResponse triggerSos(Long meetupId, SafetyDtos.TriggerSosRequest req) {
        User currentUser = currentUserService.getCurrentUser();

        Meetup meetup = meetupRepository.findById(meetupId)
                .orElseThrow(() -> new ResourceNotFoundException("Meetup not found."));

        boolean isParticipant = meetup.getProposer().getId().equals(currentUser.getId())
                || meetup.getRecipient().getId().equals(currentUser.getId());
        if (!isParticipant) {
            throw new ForbiddenException("You are not a participant of this meetup.");
        }

        if (!isMeetupActive(meetup)) {
            throw new BadRequestException("SOS can only be triggered after the scheduled meetup start.");
        }
        EmergencyContact contact = emergencyContactRepository.findByUserId(currentUser.getId())
                .orElseThrow(() -> new BadRequestException(
                        "No emergency contact found. Please add an emergency contact in Settings first."
                ));

        // Duplicate accidental click protection (60-second window for non-failed alerts)
        var recentOpt = sosAlertRepository.findFirstByMeetupIdAndTriggeredByUserIdOrderByCreatedAtDesc(
                meetupId, currentUser.getId()
        );
        if (recentOpt.isPresent()) {
            SosAlert recent = recentOpt.get();
            if (recent.getCreatedAt() != null
                    && recent.getCreatedAt().isAfter(LocalDateTime.now().minusSeconds(60))
                    && !"FAILED".equalsIgnoreCase(recent.getDeliveryStatus())) {
                return toSosAlertResponse(recent, true);
            }
        }

        User companion = meetup.getProposer().getId().equals(currentUser.getId())
                ? meetup.getRecipient()
                : meetup.getProposer();

        String locationText;
        if (req != null && req.latitude() != null && req.longitude() != null) {
            locationText = String.format(
                    Locale.ROOT,
                    "https://maps.google.com/?q=%.6f,%.6f (Lat: %.6f, Lng: %.6f)",
                    req.latitude(), req.longitude(), req.latitude(), req.longitude()
            );
        } else {
            String reason = (req != null && req.locationError() != null && !req.locationError().isBlank())
                    ? req.locationError().trim()
                    : "GPS/permission unavailable";
            String savedLocation = meetup.getLocation();
            locationText = "GPS unavailable (" + reason + "). Saved meetup location: " + savedLocation
                    + " (Map: https://www.google.com/maps/search/?api=1&query="
                    + java.net.URLEncoder.encode(savedLocation, java.nio.charset.StandardCharsets.UTF_8) + ")";
        }

        String meetupDetails = String.format(
                "Place: %s | Scheduled: %s | Companion: %s",
                meetup.getLocation(),
                meetup.getMeetupDatetime().format(SOS_TIME_FORMATTER),
                companion.getFullName()
        );

        String alertMessage = String.format(
                "EMERGENCY ALERT: %s may need assistance and is currently attending a meetup through SocioConnect. "
                        + "Current location: %s. Meetup details: %s. Alert time: %s. "
                        + "Please contact %s immediately or seek local emergency assistance if unreachable. "
                        + "This automated alert is not a replacement for local emergency services.",
                currentUser.getFullName(),
                locationText,
                meetupDetails,
                LocalDateTime.now().format(SOS_TIME_FORMATTER),
                currentUser.getFullName()
        );

        boolean liveMode = MODE_LIVE.equals(this.sosDeliveryMode);
        boolean testMode = !liveMode;
        DeliveryResult delivery = liveMode
                ? sendLiveNotifications(contact, currentUser, alertMessage)
                : new DeliveryResult(
                        "MOCK_RECORDED",
                        "MOCK MODE: SOS event recorded for development/testing only. No real SMS or email was sent."
                );
        String deliveryStatus = delivery.status();
        String deliveryDetails = delivery.details();

        SosAlert alert = new SosAlert();
        alert.setMeetupId(meetupId);
        alert.setTriggeredByUser(currentUser);
        alert.setLatitude(req != null ? req.latitude() : null);
        alert.setLongitude(req != null ? req.longitude() : null);
        alert.setLocationAccuracyMeters(req != null ? req.accuracyMeters() : null);
        alert.setMessage(alertMessage);
        alert.setDeliveryStatus(deliveryStatus);
        alert.setDeliveryDetails(deliveryDetails);
        alert.setTestMode(testMode);

        SosAlert saved = sosAlertRepository.save(alert);
        if (liveMode) {
            log.warn(
                    "SOS [LIVE] alert processed: alertId={}, meetupId={}, userId={}, status={}",
                    saved.getId(), meetupId, currentUser.getId(), deliveryStatus
            );
        } else {
            log.info(
                    "SOS [MOCK] alert recorded (no external alerts sent): alertId={}, meetupId={}, userId={}, status={}",
                    saved.getId(), meetupId, currentUser.getId(), deliveryStatus
            );
        }

        return toSosAlertResponse(saved, false);
    }

    /**
     * SOS can also be triggered independently of a meetup by any authenticated user.
     * If GPS is unavailable, use the latest accepted active/upcoming meetup location.
     */
    @Transactional
    public SafetyDtos.SosAlertResponse triggerStandaloneSos(SafetyDtos.TriggerSosRequest req) {
        User currentUser = currentUserService.getCurrentUser();
        EmergencyContact contact = emergencyContactRepository.findByUserId(currentUser.getId())
                .orElseThrow(() -> new BadRequestException(
                        "No emergency contact found. Please add an emergency contact in Settings first."
                ));

        var recentOpt = sosAlertRepository
                .findFirstByTriggeredByUserIdAndMeetupIdIsNullOrderByCreatedAtDesc(currentUser.getId());
        if (recentOpt.isPresent()) {
            SosAlert recent = recentOpt.get();
            if (recent.getCreatedAt() != null
                    && recent.getCreatedAt().isAfter(LocalDateTime.now().minusSeconds(60))
                    && !"FAILED".equalsIgnoreCase(recent.getDeliveryStatus())) {
                return toSosAlertResponse(recent, true);
            }
        }

        String locationText;
        Double latitude = req != null ? req.latitude() : null;
        Double longitude = req != null ? req.longitude() : null;
        Double accuracy = req != null ? req.accuracyMeters() : null;

        if (isValidCoordinates(latitude, longitude)) {
            locationText = String.format(
                    Locale.ROOT,
                    "https://maps.google.com/?q=%.6f,%.6f (Lat: %.6f, Lng: %.6f)",
                    latitude, longitude, latitude, longitude
            );
        } else {
            latitude = null;
            longitude = null;
            accuracy = null;
            String fallbackLocation = meetupRepository.findAllForUser(currentUser.getId()).stream()
                    .filter(m -> m.getStatus() == MeetupStatus.ACCEPTED || m.getStatus() == MeetupStatus.COMPLETED)
                    .filter(m -> m.getMeetupDatetime() != null
                            && !m.getMeetupDatetime().isBefore(LocalDateTime.now().minusHours(4)))
                    .map(Meetup::getLocation)
                    .filter(location -> location != null && !location.isBlank())
                    .findFirst()
                    .orElse(null);

            if (fallbackLocation != null) {
                locationText = "Last saved meetup location: " + fallbackLocation
                        + " (Map: https://www.google.com/maps/search/?api=1&query="
                        + java.net.URLEncoder.encode(fallbackLocation, java.nio.charset.StandardCharsets.UTF_8) + ")";
            } else {
                String reason = req != null && req.locationError() != null && !req.locationError().isBlank()
                        ? req.locationError().trim() : "GPS/permission unavailable";
                locationText = "GPS unavailable and no recent accepted meetup location is saved (" + reason + ").";
            }
        }

        String alertMessage = String.format(
                "SOCIOCONNECT EMERGENCY SOS: %s has triggered an emergency alert. "
                        + "Alert time: %s. Location: %s. "
                        + "Please contact %s immediately. If they cannot be reached, contact local emergency services. "
                        + "This automated alert is not a replacement for local emergency services.",
                currentUser.getFullName(),
                LocalDateTime.now().format(SOS_TIME_FORMATTER),
                locationText,
                currentUser.getFullName()
        );

        boolean liveMode = MODE_LIVE.equals(this.sosDeliveryMode);
        boolean testMode = !liveMode;
        DeliveryResult delivery = liveMode
                ? sendLiveNotifications(contact, currentUser, alertMessage)
                : new DeliveryResult(
                        "MOCK_RECORDED",
                        "MOCK MODE: SOS event recorded for development/testing only. No real SMS or email was sent."
                );

        SosAlert alert = new SosAlert();
        alert.setMeetupId(null);
        alert.setTriggeredByUser(currentUser);
        alert.setLatitude(latitude);
        alert.setLongitude(longitude);
        alert.setLocationAccuracyMeters(accuracy);
        alert.setMessage(alertMessage);
        alert.setDeliveryStatus(delivery.status());
        alert.setDeliveryDetails(delivery.details());
        alert.setTestMode(testMode);

        SosAlert saved = sosAlertRepository.save(alert);
        log.warn("SOS {} alert processed: alertId={}, userId={}, status={}",
                liveMode ? "[LIVE]" : "[MOCK]", saved.getId(), currentUser.getId(), delivery.status());

        return toSosAlertResponse(saved, false);
    }

    private boolean isValidCoordinates(Double latitude, Double longitude) {
        return latitude != null && longitude != null
                && Double.isFinite(latitude) && Double.isFinite(longitude)
                && latitude >= -90 && latitude <= 90
                && longitude >= -180 && longitude <= 180;
    }

    private DeliveryResult sendLiveNotifications(
            EmergencyContact contact,
            User currentUser,
            String alertMessage
    ) {
        int attempted = 0;
        int succeeded = 0;
        List<String> outcomes = new ArrayList<>();

        if (contact.getPhoneNumber() != null && !contact.getPhoneNumber().isBlank()) {
            attempted++;
            if (twilioSmsService != null && twilioSmsService.isConfigured()) {
                try {
                    twilioSmsService.sendSms(contact.getPhoneNumber(), alertMessage);
                    succeeded++;
                    outcomes.add("Primary emergency-contact SMS sent.");
                } catch (Exception ex) {
                    log.error("Primary SOS SMS delivery failed for userId={}", currentUser.getId(), ex);
                    outcomes.add("Primary emergency-contact SMS failed: " + safeError(ex));
                }
            } else {
                outcomes.add("SMS not sent: Twilio credentials are not configured.");
            }
        }

        if (contact.getSecondaryPhoneNumber() != null && !contact.getSecondaryPhoneNumber().isBlank()) {
            attempted++;
            if (twilioSmsService != null && twilioSmsService.isConfigured()) {
                try {
                    twilioSmsService.sendSms(contact.getSecondaryPhoneNumber(), alertMessage);
                    succeeded++;
                    outcomes.add("Secondary emergency-contact SMS sent.");
                } catch (Exception ex) {
                    log.error("Secondary SOS SMS delivery failed for userId={}", currentUser.getId(), ex);
                    outcomes.add("Secondary emergency-contact SMS failed: " + safeError(ex));
                }
            } else {
                outcomes.add("Secondary SMS not sent: Twilio credentials are not configured.");
            }
        }

        if (contact.getContactEmail() != null && !contact.getContactEmail().isBlank()) {
            attempted++;
            try {
                emailService.sendSosAlertEmail(
                        contact.getContactEmail(), contact.getContactName(), currentUser.getFullName(), alertMessage
                );
                succeeded++;
                outcomes.add("Primary emergency-contact email sent.");
            } catch (Exception ex) {
                log.error("Primary SOS email delivery failed for userId={}", currentUser.getId(), ex);
                outcomes.add("Primary emergency-contact email failed.");
            }
        }

        if (contact.getSecondaryEmail() != null && !contact.getSecondaryEmail().isBlank()) {
            attempted++;
            try {
                emailService.sendSosAlertEmail(
                        contact.getSecondaryEmail(), contact.getSecondaryContactName(), currentUser.getFullName(), alertMessage
                );
                succeeded++;
                outcomes.add("Secondary emergency-contact email sent.");
            } catch (Exception ex) {
                log.error("Secondary SOS email delivery failed for userId={}", currentUser.getId(), ex);
                outcomes.add("Secondary emergency-contact email failed.");
            }
        }

        if (attempted == 0) {
            return new DeliveryResult("FAILED", "No valid emergency-contact phone number or email is configured.");
        }
        String status = succeeded == attempted ? "SENT" : succeeded > 0 ? "PARTIAL" : "FAILED";
        return new DeliveryResult(status, String.join(" ", outcomes));
    }

    private String safeError(Exception ex) {
        String message = ex.getMessage();
        if (message == null || message.isBlank()) return "provider error";
        return message.length() > 180 ? message.substring(0, 180) : message;
    }

    private record DeliveryResult(String status, String details) {
    }

    @Transactional(readOnly = true)
    public List<SafetyDtos.SosAlertResponse> getMySosAlertsForMeetup(Long meetupId) {
        User currentUser = currentUserService.getCurrentUser();
        Meetup meetup = meetupRepository.findById(meetupId)
                .orElseThrow(() -> new ResourceNotFoundException("Meetup not found."));
        if (!meetup.getProposer().getId().equals(currentUser.getId())
                && !meetup.getRecipient().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Unauthorized");
        }
        return sosAlertRepository.findByMeetupIdAndTriggeredByUserIdOrderByCreatedAtDesc(meetupId, currentUser.getId())
                .stream()
                .map(alert -> toSosAlertResponse(alert, false))
                .toList();
    }

    /* ---------------- Blocking & Unblocking ---------------- */

    public boolean isBlockedEitherDirection(Long user1Id, Long user2Id) {
        return userBlockRepository.isBlockedEitherDirection(user1Id, user2Id);
    }

    @Transactional
    public void blockUser(Long targetUserId) {
        User currentUser = currentUserService.getCurrentUser();
        if (currentUser.getId().equals(targetUserId)) {
            throw new BadRequestException("You cannot block yourself.");
        }

        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        if (!userBlockRepository.existsByBlockerIdAndBlockedId(currentUser.getId(), targetUserId)) {
            userBlockRepository.save(new UserBlock(currentUser, target));
        }

        // Remove active match so chat/messaging and match list access are revoked immediately
        Long u1 = Math.min(currentUser.getId(), targetUserId);
        Long u2 = Math.max(currentUser.getId(), targetUserId);
        matchRepository.findByUser1IdAndUser2Id(u1, u2).ifPresent(matchRepository::delete);

        // Remove any pending connection requests between them
        connectionRepository.findBySenderIdAndReceiverId(currentUser.getId(), targetUserId)
                .filter(req -> req.getStatus() == ConnectionStatus.PENDING)
                .ifPresent(connectionRepository::delete);
        connectionRepository.findBySenderIdAndReceiverId(targetUserId, currentUser.getId())
                .filter(req -> req.getStatus() == ConnectionStatus.PENDING)
                .ifPresent(connectionRepository::delete);

        // Cancel any pending/accepted meetups between them
        List<Meetup> between = meetupRepository.findBetweenUsers(currentUser.getId(), targetUserId);
        for (Meetup meetup : between) {
            if (meetup.getStatus() == MeetupStatus.PENDING || meetup.getStatus() == MeetupStatus.ACCEPTED) {
                meetup.setStatus(MeetupStatus.CANCELLED);
                meetup.setRespondedAt(LocalDateTime.now());
            }
        }
        meetupRepository.saveAll(between);
    }

    @Transactional
    public void unblockUser(Long targetUserId) {
        User currentUser = currentUserService.getCurrentUser();
        if (currentUser.getId().equals(targetUserId)) {
            throw new BadRequestException("Invalid user.");
        }
        userBlockRepository.deleteByBlockerIdAndBlockedId(currentUser.getId(), targetUserId);
    }

    @Transactional(readOnly = true)
    public List<SafetyDtos.BlockedUserResponse> getBlockedUsers() {
        User currentUser = currentUserService.getCurrentUser();
        return userBlockRepository.findByBlockerIdOrderByCreatedAtDesc(currentUser.getId())
                .stream()
                .map(block -> new SafetyDtos.BlockedUserResponse(
                        block.getBlocked().getId(),
                        block.getBlocked().getFullName(),
                        block.getBlocked().getCity(),
                        block.getBlocked().getProfileImageUrl(),
                        block.getCreatedAt()
                ))
                .toList();
    }

    /* ---------------- Reporting ---------------- */

    @Transactional
    public SafetyDtos.ReportResponse reportUser(Long targetUserId, SafetyDtos.ReportUserRequest req) {
        User reporter = currentUserService.getCurrentUser();
        if (reporter.getId().equals(targetUserId)) {
            throw new BadRequestException("You cannot report yourself.");
        }

        User reportedUser = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        if (req == null || req.category() == null || req.category().isBlank()) {
            throw new BadRequestException("Please select a report category.");
        }
        String normalizedCategory = req.category().trim().toUpperCase(Locale.ROOT).replace(' ', '_');
        if (!REPORT_CATEGORIES.contains(normalizedCategory)) {
            throw new BadRequestException("Invalid report category.");
        }

        String explanation = req.explanation() == null ? null : req.explanation().trim();
        if (explanation != null && explanation.length() > 1000) {
            throw new BadRequestException("Explanation must be 1000 characters or fewer.");
        }

        UserReport report = new UserReport();
        report.setReporter(reporter);
        report.setReportedUser(reportedUser);
        report.setCategory(normalizedCategory);
        report.setExplanation(blankToNull(explanation));
        report.setStatus(UserReport.Status.OPEN);

        UserReport saved = userReportRepository.save(report);

        return new SafetyDtos.ReportResponse(
                saved.getId(),
                "Your report has been submitted privately to SocioConnect safety review.",
                saved.getCreatedAt()
        );
    }

    /* ---------------- Helpers ---------------- */

    private String validatePhone(String raw, String label) {
        if (raw == null || raw.isBlank()) {
            throw new BadRequestException(label + " is required.");
        }
        String normalized = raw.trim().replaceAll("[\\s()\\-]", "");
        if (!normalized.matches("^\\+[1-9][0-9]{7,14}$")) {
            throw new BadRequestException(label + " must be a valid phone number with country code, for example +919876543210.");
        }
        return normalized;
    }

    private String validateOptionalEmail(String raw, String label) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String trimmed = raw.trim();
        if (!EMAIL_PATTERN.matcher(trimmed).matches()) {
            throw new BadRequestException(label + " must be a valid email address.");
        }
        return trimmed;
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }

    private static String normalizeSosMode(String rawMode) {
        if (rawMode == null || rawMode.isBlank()) {
            return MODE_MOCK;
        }
        String upper = rawMode.trim().toUpperCase(Locale.ROOT);
        if (MODE_LIVE.equals(upper)) {
            return MODE_LIVE;
        }
        if (!MODE_MOCK.equals(upper)) {
            log.warn("Unrecognized app.safety.sos-delivery-mode '{}'; defaulting safely to MOCK.", rawMode);
        }
        return MODE_MOCK;
    }

    private SafetyDtos.SosAlertResponse toSosAlertResponse(SosAlert alert, boolean duplicatePrevented) {
        boolean isTest = Boolean.TRUE.equals(alert.getTestMode());
        String mode = isTest ? MODE_MOCK : MODE_LIVE;
        return new SafetyDtos.SosAlertResponse(
                alert.getId(),
                alert.getMeetupId(),
                alert.getLatitude(),
                alert.getLongitude(),
                alert.getMessage(),
                alert.getDeliveryStatus(),
                alert.getDeliveryDetails(),
                mode,
                isTest,
                duplicatePrevented,
                alert.getCreatedAt()
        );
    }
}
