package com.socioconnect.meetup;

import com.socioconnect.common.CurrentUserService;
import com.socioconnect.exception.BadRequestException;
import com.socioconnect.exception.ForbiddenException;
import com.socioconnect.exception.ResourceNotFoundException;
import com.socioconnect.match.MatchRepository;
import com.socioconnect.message.Message;
import com.socioconnect.message.MessageRepository;
import com.socioconnect.review.Review;
import com.socioconnect.review.ReviewRepository;
import com.socioconnect.safety.SafetyService;
import com.socioconnect.trust.SentimentResult;
import com.socioconnect.trust.SentimentService;
import com.socioconnect.trust.TrustScoreService;
import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;

@Service
public class MeetupService {

    private static final DateTimeFormatter DISPLAY_FORMAT = DateTimeFormatter.ofPattern("MMM dd, yyyy 'at' hh:mm a");
    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ISO_LOCAL_DATE;
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("HH:mm");

    private final MeetupRepository meetupRepository;
    private final MeetupFeedbackRepository meetupFeedbackRepository;
    private final UserRepository userRepository;
    private final MatchRepository matchRepository;
    private final MessageRepository messageRepository;
    private final ReviewRepository reviewRepository;
    private final SentimentService sentimentService;
    private final TrustScoreService trustScoreService;
    private final SafetyService safetyService;
    private final CurrentUserService currentUserService;

    public MeetupService(
            MeetupRepository meetupRepository,
            MeetupFeedbackRepository meetupFeedbackRepository,
            UserRepository userRepository,
            MatchRepository matchRepository,
            MessageRepository messageRepository,
            ReviewRepository reviewRepository,
            SentimentService sentimentService,
            TrustScoreService trustScoreService,
            SafetyService safetyService,
            CurrentUserService currentUserService
    ) {
        this.meetupRepository = meetupRepository;
        this.meetupFeedbackRepository = meetupFeedbackRepository;
        this.userRepository = userRepository;
        this.matchRepository = matchRepository;
        this.messageRepository = messageRepository;
        this.reviewRepository = reviewRepository;
        this.sentimentService = sentimentService;
        this.trustScoreService = trustScoreService;
        this.safetyService = safetyService;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public MeetupDtos.MeetupResponse proposeMeetup(Long companionId, MeetupDtos.CreateMeetupRequest req) {
        User proposer = currentUserService.getCurrentUser();

        if (proposer.getId().equals(companionId)) {
            throw new BadRequestException("You cannot schedule a meetup with yourself.");
        }

        User recipient = userRepository.findById(companionId)
                .orElseThrow(() -> new ResourceNotFoundException("Companion not found."));

        if (safetyService.isBlockedEitherDirection(proposer.getId(), recipient.getId())) {
            throw new ForbiddenException("You cannot schedule a meetup with this user.");
        }

        if (!matchRepository.areMatched(proposer.getId(), recipient.getId())) {
            throw new ForbiddenException("You can only schedule meetups with accepted matches.");
        }

        if (!safetyService.hasEmergencyContact(proposer.getId())) {
            throw new BadRequestException(
                    "EMERGENCY_CONTACT_REQUIRED: Please add your emergency contact before participating in your first meetup."
            );
        }

        if (req == null || req.location() == null || req.location().isBlank()) {
            throw new BadRequestException("Meetup location/place is required.");
        }

        String location = req.location().trim();
        if (location.length() > 255) {
            throw new BadRequestException("Meetup location must be 255 characters or fewer.");
        }

        String description = req.description() == null ? null : req.description().trim();
        if (description != null && description.isEmpty()) {
            description = null;
        }
        if (description != null && description.length() > 500) {
            throw new BadRequestException("Description must be 500 characters or fewer.");
        }

        LocalDateTime meetupDatetime = parseDateTime(req.meetupDate(), req.meetupTime());
        if (!meetupDatetime.isAfter(LocalDateTime.now())) {
            throw new BadRequestException("Meetup date and time must be in the future.");
        }

        Meetup meetup = new Meetup();
        meetup.setProposer(proposer);
        meetup.setRecipient(recipient);
        meetup.setMeetupDatetime(meetupDatetime);
        meetup.setLocation(location);
        meetup.setDescription(description);
        meetup.setStatus(MeetupStatus.PENDING);

        Meetup saved = meetupRepository.save(meetup);

        String chatNote = "📅 Meetup proposed for " + meetupDatetime.format(DISPLAY_FORMAT)
                + " at " + location
                + (description != null ? " — \"" + description + "\"" : "");
        messageRepository.save(new Message(proposer, recipient, chatNote));

        return toResponse(saved, proposer);
    }

    @Transactional
    public MeetupDtos.MeetupResponse acceptMeetup(Long meetupId) {
        User currentUser = currentUserService.getCurrentUser();
        Meetup meetup = getMeetupForParticipant(meetupId, currentUser.getId());

        if (!meetup.getRecipient().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Only the recipient can accept a meetup invitation.");
        }
        if (meetup.getStatus() != MeetupStatus.PENDING) {
            throw new BadRequestException("This meetup invitation has already been processed.");
        }
        if (safetyService.isBlockedEitherDirection(meetup.getProposer().getId(), meetup.getRecipient().getId())) {
            throw new ForbiddenException("This meetup cannot be accepted due to a user block.");
        }
        if (!safetyService.hasEmergencyContact(currentUser.getId())) {
            throw new BadRequestException(
                    "EMERGENCY_CONTACT_REQUIRED: Please add your emergency contact before participating in your first meetup."
            );
        }

        meetup.setStatus(MeetupStatus.ACCEPTED);
        meetup.setRespondedAt(LocalDateTime.now());
        Meetup saved = meetupRepository.save(meetup);

        String chatNote = "✅ Meetup accepted! See you on " + saved.getMeetupDatetime().format(DISPLAY_FORMAT)
                + " at " + saved.getLocation() + ".";
        messageRepository.save(new Message(currentUser, meetup.getProposer(), chatNote));

        return toResponse(saved, currentUser);
    }

    @Transactional
    public MeetupDtos.MeetupResponse declineMeetup(Long meetupId) {
        User currentUser = currentUserService.getCurrentUser();
        Meetup meetup = getMeetupForParticipant(meetupId, currentUser.getId());

        if (!meetup.getRecipient().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Only the recipient can decline a meetup invitation.");
        }
        if (meetup.getStatus() != MeetupStatus.PENDING) {
            throw new BadRequestException("This meetup invitation has already been processed.");
        }

        meetup.setStatus(MeetupStatus.DECLINED);
        meetup.setRespondedAt(LocalDateTime.now());
        Meetup saved = meetupRepository.save(meetup);

        String chatNote = "❌ Meetup invitation for " + saved.getMeetupDatetime().format(DISPLAY_FORMAT)
                + " at " + saved.getLocation() + " was declined.";
        messageRepository.save(new Message(currentUser, meetup.getProposer(), chatNote));

        return toResponse(saved, currentUser);
    }

    @Transactional
    public MeetupDtos.MeetupResponse cancelMeetup(Long meetupId) {
        User currentUser = currentUserService.getCurrentUser();
        Meetup meetup = getMeetupForParticipant(meetupId, currentUser.getId());

        if (meetup.getStatus() == MeetupStatus.PENDING && !meetup.getProposer().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Only the proposer can cancel a pending invitation (recipients can decline).");
        }
        if (meetup.getStatus() != MeetupStatus.PENDING && meetup.getStatus() != MeetupStatus.ACCEPTED) {
            throw new BadRequestException("This meetup can no longer be cancelled.");
        }
        if (!meetupFeedbackRepository.findByMeetupId(meetupId).isEmpty()) {
            throw new BadRequestException("This meetup already has participant feedback and can no longer be cancelled.");
        }

        meetup.setStatus(MeetupStatus.CANCELLED);
        meetup.setRespondedAt(LocalDateTime.now());
        Meetup saved = meetupRepository.save(meetup);

        User other = meetup.getProposer().getId().equals(currentUser.getId())
                ? meetup.getRecipient()
                : meetup.getProposer();
        String chatNote = "🚫 Meetup on " + saved.getMeetupDatetime().format(DISPLAY_FORMAT)
                + " at " + saved.getLocation() + " was cancelled.";
        messageRepository.save(new Message(currentUser, other, chatNote));

        return toResponse(saved, currentUser);
    }

    @Transactional(readOnly = true)
    public List<MeetupDtos.MeetupResponse> getMyMeetups() {
        User currentUser = currentUserService.getCurrentUser();
        return meetupRepository.findAllForUser(currentUser.getId())
                .stream()
                .map(m -> toResponse(m, currentUser))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MeetupDtos.MeetupResponse> getMeetupsWithCompanion(Long companionId) {
        User currentUser = currentUserService.getCurrentUser();
        return meetupRepository.findBetweenUsers(currentUser.getId(), companionId)
                .stream()
                .map(m -> toResponse(m, currentUser))
                .toList();
    }

    @Transactional
    public MeetupDtos.MeetupFeedbackResponse submitFeedback(Long meetupId, MeetupDtos.MeetupFeedbackRequest req) {
        User currentUser = currentUserService.getCurrentUser();
        Meetup meetup = getMeetupForParticipant(meetupId, currentUser.getId());

        if (meetup.getStatus() != MeetupStatus.ACCEPTED && meetup.getStatus() != MeetupStatus.COMPLETED) {
            throw new BadRequestException("Feedback can only be submitted for accepted meetups.");
        }
        if (!meetup.getMeetupDatetime().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Feedback can only be submitted after the scheduled meetup time has passed.");
        }
        if (meetupFeedbackRepository.existsByMeetupIdAndReviewerId(meetupId, currentUser.getId())) {
            throw new BadRequestException("You have already submitted feedback for this meetup.");
        }
        if (req == null || req.wasSuccessful() == null) {
            throw new BadRequestException("Please indicate whether the meetup was successful.");
        }

        User otherUser = meetup.getProposer().getId().equals(currentUser.getId())
                ? meetup.getRecipient()
                : meetup.getProposer();

        MeetupFeedback feedback = new MeetupFeedback();
        feedback.setMeetup(meetup);
        feedback.setReviewer(currentUser);
        feedback.setReviewedUser(otherUser);
        feedback.setWasSuccessful(req.wasSuccessful());

        Integer submittedRating = null;
        if (Boolean.TRUE.equals(req.wasSuccessful())) {
            if (req.rating() == null || req.rating() < 1 || req.rating() > 5) {
                throw new BadRequestException("Please provide a star rating between 1 and 5.");
            }
            if (reviewRepository.existsByMeetupIdAndReviewerId(meetupId, currentUser.getId())) {
                throw new BadRequestException("You have already reviewed this meetup.");
            }

            String comment = req.comment() == null ? "" : req.comment().trim();
            if (comment.length() > 1000) {
                throw new BadRequestException("Review comment must be 1000 characters or fewer.");
            }

            SentimentResult sentiment = sentimentService.analyze(comment);
            Review review = new Review(currentUser, otherUser, req.rating(), comment);
            review.setMeetup(meetup);
            review.setSentiment(sentiment.sentiment());
            review.setSentimentScore(sentiment.score());
            reviewRepository.save(review);

            feedback.setExplanation(comment.isEmpty() ? null : comment);
            submittedRating = req.rating();

            int currentCompleted = otherUser.getCompletedMeetupsCount() != null
                    ? otherUser.getCompletedMeetupsCount()
                    : 0;
            otherUser.setCompletedMeetupsCount(currentCompleted + 1);
            userRepository.save(otherUser);
        } else {
            if (req.failureReason() == null || req.failureReason().isBlank()) {
                throw new BadRequestException("Please select a reason why the meetup was unsuccessful.");
            }
            String reason = req.failureReason().trim();
            String explanation = req.explanation() == null ? null : req.explanation().trim();
            if (explanation != null && explanation.length() > 1000) {
                throw new BadRequestException("Explanation must be 1000 characters or fewer.");
            }
            feedback.setFailureReason(reason);
            feedback.setExplanation(explanation != null && !explanation.isEmpty() ? explanation : null);
        }

        MeetupFeedback savedFeedback = meetupFeedbackRepository.save(feedback);

        // Transition meetup to COMPLETED only after both participants have submitted feedback
        boolean proposerSubmitted = meetupFeedbackRepository.existsByMeetupIdAndReviewerId(
                meetupId, meetup.getProposer().getId()
        );
        boolean recipientSubmitted = meetupFeedbackRepository.existsByMeetupIdAndReviewerId(
                meetupId, meetup.getRecipient().getId()
        );
        if (meetup.getStatus() == MeetupStatus.ACCEPTED && proposerSubmitted && recipientSubmitted) {
            meetup.setStatus(MeetupStatus.COMPLETED);
            meetupRepository.save(meetup);
        }

        trustScoreService.recalculateTrustScore(otherUser.getId());

        return new MeetupDtos.MeetupFeedbackResponse(
                savedFeedback.getId(),
                meetupId,
                Boolean.TRUE.equals(savedFeedback.getWasSuccessful()),
                submittedRating,
                savedFeedback.getFailureReason(),
                savedFeedback.getExplanation(),
                savedFeedback.getCreatedAt()
        );
    }

    private Meetup getMeetupForParticipant(Long meetupId, Long userId) {
        Meetup meetup = meetupRepository.findById(meetupId)
                .orElseThrow(() -> new ResourceNotFoundException("Meetup not found."));
        boolean isParticipant = meetup.getProposer().getId().equals(userId)
                || meetup.getRecipient().getId().equals(userId);
        if (!isParticipant) {
            throw new ForbiddenException("You do not have permission to access this meetup.");
        }
        return meetup;
    }

    private LocalDateTime parseDateTime(String dateStr, String timeStr) {
        if (dateStr == null || dateStr.isBlank() || timeStr == null || timeStr.isBlank()) {
            throw new BadRequestException("Meetup date and time are required.");
        }
        try {
            LocalDate date = LocalDate.parse(dateStr.trim());
            LocalTime time = LocalTime.parse(timeStr.trim());
            return LocalDateTime.of(date, time);
        } catch (DateTimeParseException ex) {
            throw new BadRequestException("Please provide a valid meetup date and time.");
        }
    }

    private MeetupDtos.MeetupResponse toResponse(Meetup meetup, User currentUser) {
        boolean isProposer = meetup.getProposer().getId().equals(currentUser.getId());
        User companion = isProposer ? meetup.getRecipient() : meetup.getProposer();

        List<MeetupFeedback> feedbacks = meetupFeedbackRepository.findByMeetupId(meetup.getId());
        MeetupFeedback myFeedback = feedbacks.stream()
                .filter(fb -> fb.getReviewer().getId().equals(currentUser.getId()))
                .findFirst()
                .orElse(null);

        boolean isPending = meetup.getStatus() == MeetupStatus.PENDING;
        boolean canAccept = isPending && !isProposer;
        boolean canDecline = isPending && !isProposer;
        boolean canCancel = (isPending && isProposer)
                || (meetup.getStatus() == MeetupStatus.ACCEPTED && feedbacks.isEmpty());

        boolean myFeedbackSubmitted = myFeedback != null;
        // SafetyService owns the active SOS window; feedback does not end safety access.
        boolean isActive = safetyService.isMeetupActive(meetup);
        boolean hasContact = safetyService.hasEmergencyContact(currentUser.getId());
        boolean canTriggerSos = isActive && hasContact;

        boolean pastTime = meetup.getMeetupDatetime().isBefore(LocalDateTime.now());
        boolean needsFeedback = (meetup.getStatus() == MeetupStatus.ACCEPTED || meetup.getStatus() == MeetupStatus.COMPLETED)
                && pastTime
                && !myFeedbackSubmitted;

        return new MeetupDtos.MeetupResponse(
                meetup.getId(),
                meetup.getStatus().name(),
                meetup.getMeetupDatetime(),
                meetup.getMeetupDatetime().toLocalDate().format(DATE_FORMAT),
                meetup.getMeetupDatetime().toLocalTime().format(TIME_FORMAT),
                meetup.getLocation(),
                meetup.getDescription(),
                isProposer,
                canAccept,
                canDecline,
                canCancel,
                isActive,
                canTriggerSos,
                needsFeedback,
                myFeedbackSubmitted,
                myFeedback != null ? myFeedback.getWasSuccessful() : null,
                new MeetupDtos.CompanionSummary(
                        companion.getId(),
                        companion.getFullName(),
                        companion.getProfileImageUrl(),
                        companion.getCity(),
                        companion.getVerified(),
                        companion.getTrustScore(),
                        companion.isNewUser()
                ),
                meetup.getCreatedAt(),
                meetup.getRespondedAt()
        );
    }
}
