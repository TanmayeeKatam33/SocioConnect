
package com.socioconnect.availability;

import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/availability")
public class UserAvailabilityController {

    private final UserAvailabilityService availabilityService;
    private final UserRepository userRepository;

    public UserAvailabilityController(
            UserAvailabilityService availabilityService,
            UserRepository userRepository
    ) {
        this.availabilityService = availabilityService;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<AvailabilityResponse> addAvailability(
            Authentication authentication,
            @RequestBody AvailabilityRequest request
    ) {
        User user = getAuthenticatedUser(authentication);

        UserAvailability availability = availabilityService.addAvailability(
                user.getId(),
                request.startAt(),
                request.endAt(),
                request.timezoneId()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(toResponse(availability));
    }

    @GetMapping
    public ResponseEntity<List<AvailabilityResponse>> getMyAvailability(
            Authentication authentication
    ) {
        User user = getAuthenticatedUser(authentication);

        List<AvailabilityResponse> response = availabilityService
                .getUpcomingAvailability(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{availabilityId}")
    public ResponseEntity<Void> deleteAvailability(
            Authentication authentication,
            @PathVariable Long availabilityId
    ) {
        User user = getAuthenticatedUser(authentication);

        availabilityService.deleteAvailability(
                user.getId(),
                availabilityId
        );

        return ResponseEntity.noContent().build();
    }

    private User getAuthenticatedUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private AvailabilityResponse toResponse(UserAvailability availability) {
        return new AvailabilityResponse(
                availability.getId(),
                availability.getStartAt(),
                availability.getEndAt(),
                availability.getTimezoneId()
        );
    }

    public record AvailabilityRequest(
            LocalDateTime startAt,
            LocalDateTime endAt,
            String timezoneId
    ) {}

    public record AvailabilityResponse(
            Long id,
            LocalDateTime startAt,
            LocalDateTime endAt,
            String timezoneId
    ) {}
}
