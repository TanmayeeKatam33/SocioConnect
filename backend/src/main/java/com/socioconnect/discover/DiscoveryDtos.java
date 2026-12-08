package com.socioconnect.discovery;

import java.util.Set;

public final class DiscoveryDtos {
    private DiscoveryDtos() {}

    public record DiscoveryProfileResponse(
            Long id,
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
            Set<String> commonInterests,
            Double distanceKm,
            Double interestScore,
            Double distanceScore,
            Double availabilityScore,
            Double compatibilityScore,
            Boolean availableNow,
            String availabilityLabel,
            Boolean isMatch
    ) {}
}
