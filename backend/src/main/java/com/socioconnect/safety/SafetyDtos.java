package com.socioconnect.safety;

import java.time.LocalDateTime;

public final class SafetyDtos {

    private SafetyDtos() {
    }

    public record EmergencyContactRequest(
            String contactName,
            String relationship,
            String phoneNumber,
            String contactEmail,
            String secondaryContactName,
            String secondaryRelationship,
            String secondaryPhoneNumber,
            String secondaryEmail
    ) {
    }

    public record EmergencyContactResponse(
            boolean hasEmergencyContact,
            String contactName,
            String relationship,
            String phoneNumber,
            String contactEmail,
            String secondaryContactName,
            String secondaryRelationship,
            String secondaryPhoneNumber,
            String secondaryEmail,
            LocalDateTime updatedAt
    ) {
    }

    public record TriggerSosRequest(
            Double latitude,
            Double longitude,
            Double accuracyMeters,
            String locationError
    ) {
    }

    public record SosAlertResponse(
            Long id,
            Long meetupId,
            Double latitude,
            Double longitude,
            String message,
            String deliveryStatus,
            String deliveryDetails,
            String deliveryMode,
            boolean testMode,
            boolean duplicatePrevented,
            LocalDateTime createdAt
    ) {
    }

    public record ReportUserRequest(
            String category,
            String explanation
    ) {
    }

    public record ReportResponse(
            Long reportId,
            String message,
            LocalDateTime createdAt
    ) {
    }

    public record BlockedUserResponse(
            Long userId,
            String fullName,
            String city,
            String profileImageUrl,
            LocalDateTime blockedAt
    ) {
    }
}
