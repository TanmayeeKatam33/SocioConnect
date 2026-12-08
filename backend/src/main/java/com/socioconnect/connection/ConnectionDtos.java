
package com.socioconnect.connection;

import java.time.LocalDateTime;
import java.util.Set;

public final class ConnectionDtos {

    private ConnectionDtos() {
    }

    public record ConnectionResponse(
            Long requestId,
            Long userId,
            String fullName,
            Integer age,
            String gender,
            String city,
            String bio,
            String profileImageUrl,
            Boolean verified,
            Double trustScore,
            Double averageRating,
            Integer reviewCount,
            Boolean isNewUser,
            Set<String> interests,
            ConnectionStatus status,
            LocalDateTime createdAt
    ) {
    }

    public record StatusResponse(
            String message,
            ConnectionStatus status
    ) {
    }

    public static ConnectionResponse fromReceivedRequest(
            ConnectionRequest request
    ) {
        var user = request.getSender();

        return new ConnectionResponse(
                request.getId(),
                user.getId(),
                user.getFullName(),
                user.getAge(),
                user.getGender(),
                user.getCity(),
                user.getBio(),
                user.getProfileImageUrl(),
                user.getVerified(),
                user.getTrustScore(),
                user.getAverageRating(),
                user.getReviewCount(),
                user.isNewUser(),
                user.getInterests(),
                request.getStatus(),
                request.getCreatedAt()
        );
    }

    public static ConnectionResponse fromSentRequest(
            ConnectionRequest request
    ) {
        var user = request.getReceiver();

        return new ConnectionResponse(
                request.getId(),
                user.getId(),
                user.getFullName(),
                user.getAge(),
                user.getGender(),
                user.getCity(),
                user.getBio(),
                user.getProfileImageUrl(),
                user.getVerified(),
                user.getTrustScore(),
                user.getAverageRating(),
                user.getReviewCount(),
                user.isNewUser(),
                user.getInterests(),
                request.getStatus(),
                request.getCreatedAt()
        );
    }
}
