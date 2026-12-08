package com.socioconnect.review;

import com.socioconnect.common.CurrentUserService;
import com.socioconnect.exception.BadRequestException;
import com.socioconnect.exception.ForbiddenException;
import com.socioconnect.exception.ResourceNotFoundException;
import com.socioconnect.match.MatchRepository;
import com.socioconnect.safety.UserBlockRepository;
import com.socioconnect.trust.SentimentResult;
import com.socioconnect.trust.SentimentService;
import com.socioconnect.trust.TrustScoreService;
import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final MatchRepository matchRepository;
    private final CurrentUserService currentUserService;
    private final SentimentService sentimentService;
    private final TrustScoreService trustScoreService;
    private final UserBlockRepository userBlockRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            UserRepository userRepository,
            MatchRepository matchRepository,
            CurrentUserService currentUserService,
            SentimentService sentimentService,
            TrustScoreService trustScoreService,
            UserBlockRepository userBlockRepository
    ) {
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
        this.matchRepository = matchRepository;
        this.currentUserService = currentUserService;
        this.sentimentService = sentimentService;
        this.trustScoreService = trustScoreService;
        this.userBlockRepository = userBlockRepository;
    }

    @Transactional
    public ReviewDtos.ReviewResponse createReview(
            Long reviewedUserId,
            ReviewDtos.CreateReviewRequest request
    ) {

        User reviewer = currentUserService.getCurrentUser();

        if (reviewer.getId().equals(reviewedUserId)) {
            throw new BadRequestException(
                    "You cannot review yourself"
            );
        }

        if (request.rating() == null
                || request.rating() < 1
                || request.rating() > 5) {

            throw new BadRequestException(
                    "Rating must be between 1 and 5"
            );
        }

        User reviewedUser = userRepository
                .findById(reviewedUserId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        if (userBlockRepository.isBlockedEitherDirection(
                reviewer.getId(),
                reviewedUserId
        )) {
            throw new ForbiddenException(
                    "You cannot review a blocked user"
            );
        }

        if (!matchRepository.areMatched(
                reviewer.getId(),
                reviewedUserId
        )) {
            throw new ForbiddenException(
                    "You can only review accepted matches"
            );
        }

        if (reviewRepository
                .existsByReviewerIdAndReviewedUserIdAndMeetupIsNull(
                        reviewer.getId(),
                        reviewedUserId
                )) {

            throw new BadRequestException(
                    "You have already submitted a standalone review for this user"
            );
        }

        String comment = request.comment() == null
                ? ""
                : request.comment().trim();

        SentimentResult sentimentResult =
                sentimentService.analyze(comment);

        Review review = new Review(
                reviewer,
                reviewedUser,
                request.rating(),
                comment
        );

        review.setSentiment(
                sentimentResult.sentiment()
        );

        review.setSentimentScore(
                sentimentResult.score()
        );

        Review savedReview =
                reviewRepository.save(review);

        trustScoreService.recalculateTrustScore(
                reviewedUserId
        );

        return ReviewDtos.fromReview(savedReview);
    }

    public List<ReviewDtos.ReviewResponse> getReviewsForUser(
            Long userId
    ) {

        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException(
                    "User not found"
            );
        }

        return reviewRepository
                .findByReviewedUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(ReviewDtos::fromReview)
                .toList();
    }

    public List<ReviewDtos.ReviewResponse> getMyReceivedReviews() {

        User currentUser =
                currentUserService.getCurrentUser();

        return getReviewsForUser(
                currentUser.getId()
        );
    }

    public List<ReviewDtos.ReviewResponse> getMyWrittenReviews() {

        User currentUser =
                currentUserService.getCurrentUser();

        return reviewRepository
                .findByReviewerIdOrderByCreatedAtDesc(
                        currentUser.getId()
                )
                .stream()
                .map(ReviewDtos::fromReview)
                .toList();
    }
}