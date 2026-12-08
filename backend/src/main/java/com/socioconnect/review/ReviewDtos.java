package com.socioconnect.review;

import java.time.LocalDateTime;

public final class ReviewDtos {

    private ReviewDtos() {
    }

    public record CreateReviewRequest(
            Integer rating,
            String comment
    ) {
    }

    public record ReviewResponse(
            Long id,
            Long meetupId,
            Long reviewerId,
            String reviewerName,
            Long reviewedUserId,
            String reviewedUserName,
            Integer rating,
            String comment,
            String sentiment,
            Double sentimentScore,
            LocalDateTime createdAt
    ) {
    }

    public static ReviewResponse fromReview(
            Review review
    ) {
        return new ReviewResponse(
                review.getId(),
                review.getMeetup() != null ? review.getMeetup().getId() : null,
                review.getReviewer().getId(),
                review.getReviewer().getFullName(),
                review.getReviewedUser().getId(),
                review.getReviewedUser().getFullName(),
                review.getRating(),
                review.getComment(),
                review.getSentiment(),
                review.getSentimentScore(),
                review.getCreatedAt()
        );
    }
}