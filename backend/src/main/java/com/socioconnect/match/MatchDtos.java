package com.socioconnect.match;

import com.socioconnect.user.User;

import java.time.LocalDateTime;
import java.util.Set;

public final class MatchDtos {

    private MatchDtos() {
    }

    public record MatchResponse(
            Long matchId,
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
            LocalDateTime matchedAt
    ) {
    }

    public static MatchResponse fromMatch(
            Match match,
            Long currentUserId
    ) {

        User companion;

        if (match.getUser1().getId().equals(currentUserId)) {
            companion = match.getUser2();
        } else {
            companion = match.getUser1();
        }

        return new MatchResponse(
                match.getId(),
                companion.getId(),
                companion.getFullName(),
                companion.getAge(),
                companion.getGender(),
                companion.getCity(),
                companion.getBio(),
                companion.getProfileImageUrl(),
                companion.getVerified(),
                companion.getTrustScore(),
                companion.getAverageRating(),
                companion.getReviewCount(),
                companion.isNewUser(),
                companion.getInterests(),
                match.getCreatedAt()
        );
    }
}