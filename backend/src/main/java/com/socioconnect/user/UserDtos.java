package com.socioconnect.user;

import java.util.Set;

public final class UserDtos {

    private UserDtos() {
    }

    public record ProfileUpdateRequest(
            String fullName,
            String phone,
            Integer age,
            String gender,
            String city,
            Double latitude,
            Double longitude,
            String bio,
            String profileImageUrl,
            Set<String> interests
    ) {
    }

    public record UserResponse(
            Long id,
            String fullName,
            String email,
            String phone,
            Integer age,
            String gender,
            String city,
            Double latitude,
            Double longitude,
            String bio,
            String profileImageUrl,
            Boolean verified,
            Boolean faceVerified,
            Boolean profileCompleted,
            Double trustScore,
            Double averageRating,
            Integer reviewCount,
            Integer completedMeetupsCount,
            Boolean isNewUser,
            Set<String> interests
    ) {
    }

    public record PublicProfileResponse(
            Long id,
            String fullName,
            Integer age,
            String gender,
            String city,
            String bio,
            String profileImageUrl,
            Boolean verified,
            Boolean faceVerified,
            Double trustScore,
            Double averageRating,
            Integer reviewCount,
            Integer completedMeetupsCount,
            Boolean isNewUser,
            Set<String> interests
    ) {
    }

    public static UserResponse toUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getAge(),
                user.getGender(),
                user.getCity(),
                user.getLatitude(),
                user.getLongitude(),
                user.getBio(),
                user.getProfileImageUrl(),
                user.getVerified(),
                user.getFaceVerified(),
                user.getProfileCompleted(),
                user.getTrustScore(),
                user.getAverageRating(),
                user.getReviewCount(),
                user.getCompletedMeetupsCount(),
                user.isNewUser(),
                user.getInterests()
        );
    }

    public static PublicProfileResponse toPublicProfileResponse(User user) {
        return new PublicProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getAge(),
                user.getGender(),
                user.getCity(),
                user.getBio(),
                user.getProfileImageUrl(),
                user.getVerified(),
                user.getFaceVerified(),
                user.getTrustScore(),
                user.getAverageRating(),
                user.getReviewCount(),
                user.getCompletedMeetupsCount(),
                user.isNewUser(),
                user.getInterests()
        );
    }
}