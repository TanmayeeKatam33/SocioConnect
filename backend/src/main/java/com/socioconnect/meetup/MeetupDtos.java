package com.socioconnect.meetup;

import java.time.LocalDateTime;

public final class MeetupDtos {

    private MeetupDtos() {
    }

    public record CreateMeetupRequest(
            String meetupDate,
            String meetupTime,
            String location,
            String description
    ) {
    }

    public record MeetupFeedbackRequest(
            Boolean wasSuccessful,
            Integer rating,
            String comment,
            String failureReason,
            String explanation
    ) {
    }

    public record CompanionSummary(
            Long userId,
            String fullName,
            String profileImageUrl,
            String city,
            Boolean verified,
            Double trustScore,
            Boolean isNewUser
    ) {
    }

    public record MeetupResponse(
            Long id,
            String status,
            LocalDateTime meetupDatetime,
            String meetupDate,
            String meetupTime,
            String location,
            String description,
            boolean isProposer,
            boolean canAccept,
            boolean canDecline,
            boolean canCancel,
            boolean isActive,
            boolean canTriggerSos,
            boolean needsFeedback,
            boolean myFeedbackSubmitted,
            Boolean myFeedbackWasSuccessful,
            CompanionSummary companion,
            LocalDateTime createdAt,
            LocalDateTime respondedAt
    ) {
    }

    public record MeetupFeedbackResponse(
            Long id,
            Long meetupId,
            boolean wasSuccessful,
            Integer rating,
            String failureReason,
            String explanation,
            LocalDateTime createdAt
    ) {
    }
}
