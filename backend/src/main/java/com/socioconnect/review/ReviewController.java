package com.socioconnect.review;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(
            ReviewService reviewService
    ) {
        this.reviewService = reviewService;
    }

    @PostMapping("/{userId}")
    public ResponseEntity<ReviewDtos.ReviewResponse> createReview(
            @PathVariable Long userId,
            @RequestBody ReviewDtos.CreateReviewRequest request
    ) {
        return ResponseEntity.ok(
                reviewService.createReview(
                        userId,
                        request
                )
        );
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ReviewDtos.ReviewResponse>> getReviewsForUser(
            @PathVariable Long userId
    ) {
        return ResponseEntity.ok(
                reviewService.getReviewsForUser(userId)
        );
    }

    @GetMapping("/me")
    public ResponseEntity<List<ReviewDtos.ReviewResponse>> getMyReceivedReviews() {

        return ResponseEntity.ok(
                reviewService.getMyReceivedReviews()
        );
    }

    @GetMapping("/written")
    public ResponseEntity<List<ReviewDtos.ReviewResponse>> getMyWrittenReviews() {

        return ResponseEntity.ok(
                reviewService.getMyWrittenReviews()
        );
    }
}