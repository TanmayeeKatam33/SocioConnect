package com.socioconnect.trust;

import com.socioconnect.exception.ResourceNotFoundException;
import com.socioconnect.meetup.MeetupFeedback;
import com.socioconnect.meetup.MeetupFeedbackRepository;
import com.socioconnect.review.Review;
import com.socioconnect.review.ReviewRepository;
import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Computes and persists user Trust Scores strictly on the backend.
 *
 * Formula (anchored at baseline prior = 50.0 with smoothing weight C = 3.0):
 * 1. New users with 0 reviews and 0 meetup feedback start at exact 50.0.
 * 2. Each review r contributes a quality score Q_r in [0, 100]:
 *      R_r = ((rating - 1) / 4) * 100        (75% weight)
 *      S_r = ((sentimentScore + 1) / 2) * 100 (25% weight)
 *      Q_r = 0.75 * R_r + 0.25 * S_r
 *    Verified meetup reviews (linked to a Meetup) carry weight w = 1.25;
 *    standalone reviews carry weight w = 1.0.
 * 3. Bayesian blended score:
 *      base = (3.0 * 50.0 + sum(w_r * Q_r)) / (3.0 + sum(w_r))
 *    This prevents a single review from swinging a user's score to 0 or 100.
 * 4. Verified meetup feedback adjustment:
 *      +1.5 per confirmed successful meetup (capped at +12.0)
 *      -4.0 per no-show or unsafe/uncomfortable report (capped at -20.0)
 * 5. Clamped to [0.0, 100.0] and rounded to 2 decimal places.
 */
@Service
public class TrustScoreService {

    private static final double BASELINE_PRIOR = 50.0;
    private static final double PRIOR_WEIGHT = 3.0;

    private final ReviewRepository reviewRepository;
    private final MeetupFeedbackRepository meetupFeedbackRepository;
    private final UserRepository userRepository;

    public TrustScoreService(
            ReviewRepository reviewRepository,
            MeetupFeedbackRepository meetupFeedbackRepository,
            UserRepository userRepository
    ) {
        this.reviewRepository = reviewRepository;
        this.meetupFeedbackRepository = meetupFeedbackRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void recalculateTrustScore(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        List<Review> reviews =
                reviewRepository
                        .findByReviewedUserIdOrderByCreatedAtDesc(
                                userId
                        );
        List<MeetupFeedback> feedbacks =
                meetupFeedbackRepository
                        .findByReviewedUserIdOrderByCreatedAtDesc(
                                userId
                        );

        if (reviews.isEmpty() && feedbacks.isEmpty()) {
            user.setAverageRating(0.0);
            user.setReviewCount(0);
            user.setTrustScore(BASELINE_PRIOR);
            userRepository.save(user);
            return;
        }

        double ratingTotal = 0.0;
        double weightedQualitySum = 0.0;
        double totalWeights = 0.0;

        for (Review review : reviews) {
            ratingTotal += review.getRating();
            double starPct = ((review.getRating() - 1.0) / 4.0) * 100.0;
            double sentVal = review.getSentimentScore() != null ? review.getSentimentScore() : 0.0;
            double sentPct = ((sentVal + 1.0) / 2.0) * 100.0;
            double quality = 0.75 * starPct + 0.25 * sentPct;

            double weight = review.getMeetup() != null ? 1.25 : 1.0;
            weightedQualitySum += weight * quality;
            totalWeights += weight;
        }

        int reviewCount = reviews.size();
        double averageRating = reviewCount > 0 ? round(ratingTotal / reviewCount) : 0.0;

        double baseScore = (PRIOR_WEIGHT * BASELINE_PRIOR + weightedQualitySum)
                / (PRIOR_WEIGHT + totalWeights);

        int successfulMeetups = 0;
        double penalty = 0.0;
        for (MeetupFeedback fb : feedbacks) {
            if (Boolean.TRUE.equals(fb.getWasSuccessful())) {
                successfulMeetups++;
            } else {
                String reason = fb.getFailureReason() != null ? fb.getFailureReason().toLowerCase() : "";
                if (reason.contains("did not arrive") || reason.contains("unsafe") || reason.contains("uncomfortable")) {
                    penalty += 4.0;
                } else if (reason.contains("cancelled")) {
                    penalty += 1.5;
                }
            }
        }

        double meetupBonus = Math.min(12.0, successfulMeetups * 1.5);
        double meetupPenalty = Math.min(20.0, penalty);

        double trustScore = baseScore + meetupBonus - meetupPenalty;
        trustScore = Math.max(0.0, Math.min(100.0, trustScore));
        trustScore = round(trustScore);

        user.setAverageRating(averageRating);
        user.setReviewCount(reviewCount);
        user.setTrustScore(trustScore);
        userRepository.save(user);
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}