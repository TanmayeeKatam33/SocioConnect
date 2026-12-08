package com.socioconnect.review;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    boolean existsByReviewerIdAndReviewedUserId(
            Long reviewerId,
            Long reviewedUserId
    );

    boolean existsByReviewerIdAndReviewedUserIdAndMeetupIsNull(
            Long reviewerId,
            Long reviewedUserId
    );

    boolean existsByMeetupIdAndReviewerId(
            Long meetupId,
            Long reviewerId
    );

    List<Review> findByReviewedUserIdOrderByCreatedAtDesc(
            Long reviewedUserId
    );

    List<Review> findByReviewerIdOrderByCreatedAtDesc(
            Long reviewerId
    );

    long countByReviewedUserId(
            Long reviewedUserId
    );
}