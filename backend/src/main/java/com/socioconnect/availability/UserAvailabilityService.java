
package com.socioconnect.availability;

import com.socioconnect.user.User;
import com.socioconnect.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.Instant;
import java.util.List;

@Service
public class UserAvailabilityService {

    private final UserAvailabilityRepository availabilityRepository;
    private final UserRepository userRepository;

    public UserAvailabilityService(
            UserAvailabilityRepository availabilityRepository,
            UserRepository userRepository
    ) {
        this.availabilityRepository = availabilityRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public UserAvailability addAvailability(
            Long userId,
            LocalDateTime startAt,
            LocalDateTime endAt,
            String timezoneId
    ) {
        validateSlot(startAt, endAt, timezoneId);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        UserAvailability availability = new UserAvailability(
                user, startAt, endAt, timezoneId
        );

        return availabilityRepository.save(availability);
    }

    @Transactional(readOnly = true)
    public List<UserAvailability> getUpcomingAvailability(Long userId) {
        Instant now = Instant.now();
        return availabilityRepository.findByUserIdOrderByStartAtAsc(userId)
                .stream()
                .filter(slot -> slot.getEndAt().atZone(zoneFor(slot)).toInstant().isAfter(now))
                .toList();
    }

    @Transactional
    public void deleteAvailability(Long userId, Long availabilityId) {
        UserAvailability availability = availabilityRepository
                .findById(availabilityId)
                .orElseThrow(() ->
                        new RuntimeException("Availability slot not found"));

        if (!availability.getUser().getId().equals(userId)) {
            throw new RuntimeException("You cannot delete another user's availability");
        }

        availabilityRepository.delete(availability);
    }

    private ZoneId zoneFor(UserAvailability slot) {
        try {
            return ZoneId.of(slot.getTimezoneId());
        } catch (Exception ignored) {
            return ZoneId.of("UTC");
        }
    }

    private void validateSlot(
            LocalDateTime startAt,
            LocalDateTime endAt,
            String timezoneId
    ) {
        if (startAt == null || endAt == null || !endAt.isAfter(startAt)) {
            throw new IllegalArgumentException("End time must be after start time");
        }

        ZoneId zone = ZoneId.of("UTC");
        if (timezoneId != null && !timezoneId.isBlank()) {
            try {
                zone = ZoneId.of(timezoneId);
            } catch (Exception exception) {
                throw new IllegalArgumentException("Invalid timezone");
            }
        }
        if (!startAt.atZone(zone).toInstant().isAfter(Instant.now())) {
            throw new IllegalArgumentException("Availability must be in the future");
        }
    }
}
